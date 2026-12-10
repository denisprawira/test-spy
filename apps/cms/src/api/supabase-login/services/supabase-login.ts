import { randomUUID } from 'node:crypto';
import type { Core } from '@strapi/strapi';

type Context = Parameters<Core.ControllerHandler>[0];

export type AdminUser = { id: number | string; email: string; isActive?: boolean; blocked?: boolean };

export type PasswordCheck =
  | { ok: true; email: string }
  | { ok: false; reason: 'invalid-credentials' | 'email-not-confirmed' | 'supabase-rate-limited' | 'supabase-refused' };

export type AdminLookup = { ok: true; user: AdminUser } | { ok: false; reason: 'not-allowed' | 'inactive' };

type SupabaseConfig = { url: string; anonKey: string };

type SupabaseSession = {
  access_token?: string;
  user?: { email?: string; email_confirmed_at?: string | null };
};

type SupabaseError = { error_code?: string; error?: string; error_description?: string; msg?: string };

const SUPABASE_TIMEOUT_MS = 10_000;
const REFRESH_COOKIE = 'strapi_admin_refresh';

const service = ({ strapi }: { strapi: Core.Strapi }) => {
  const supabase = (): SupabaseConfig => strapi.config.get('supabase') as SupabaseConfig;
  const adminUsers = () => strapi.service('admin::user');

  /** Path part of one of Strapi's resolved absolute URLs, without a trailing slash. */
  const pathOf = (key: string, fallback: string): string => {
    try {
      return new URL(String(strapi.config.get(key))).pathname.replace(/\/+$/, '') || '/';
    } catch {
      return fallback;
    }
  };

  // Strapi opens a Supabase session to answer the password grant. Strapi does not need it,
  // so it is ended straight away. If that fails, Supabase expires it on its own.
  const endSupabaseSession = async (accessToken: string | undefined): Promise<void> => {
    if (!accessToken) return;
    const { url, anonKey } = supabase();
    try {
      await fetch(`${url}/auth/v1/logout?scope=local`, {
        method: 'POST',
        headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(SUPABASE_TIMEOUT_MS),
      });
    } catch (error) {
      strapi.log.debug(`Could not end the Supabase session after admin sign-in: ${String(error)}`);
    }
  };

  return {
    isConfigured(): boolean {
      const { url, anonKey } = supabase();
      return Boolean(url && anonKey);
    },

    /** Checks an email and password with Supabase Auth's password grant. */
    async checkPassword(email: string, password: string): Promise<PasswordCheck> {
      const { url, anonKey } = supabase();
      const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(SUPABASE_TIMEOUT_MS),
      });

      if (response.status === 429) return { ok: false, reason: 'supabase-rate-limited' };
      if (response.status >= 500) throw new Error(`Supabase Auth answered HTTP ${response.status}`);
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as SupabaseError;
        // Newer Supabase Auth sends error_code; older versions send error "invalid_grant" with a description.
        const description = `${body.error_description ?? ''} ${body.msg ?? ''}`;
        if (body.error_code === 'email_not_confirmed' || /not confirmed/i.test(description)) {
          return { ok: false, reason: 'email-not-confirmed' };
        }
        if (body.error_code === 'invalid_credentials' || body.error === 'invalid_grant') {
          return { ok: false, reason: 'invalid-credentials' };
        }
        strapi.log.warn(
          `Supabase refused an admin sign-in: HTTP ${response.status}, error_code ${body.error_code ?? body.error ?? 'none'}`,
        );
        return { ok: false, reason: 'supabase-refused' };
      }

      const session = (await response.json()) as SupabaseSession;
      await endSupabaseSession(session.access_token);

      const user = session.user ?? {};
      if (typeof user.email !== 'string' || user.email === '') return { ok: false, reason: 'supabase-refused' };
      // Supabase normally refuses unconfirmed emails itself; this also covers projects set up differently.
      if (!user.email_confirmed_at) return { ok: false, reason: 'email-not-confirmed' };

      return { ok: true, email: user.email.toLowerCase() };
    },

    /**
     * Finds the Strapi admin user for a Supabase-verified email. Only people granted access on
     * the "User access" page have one; revoking access deactivates it.
     */
    async findAdmin(email: string): Promise<AdminLookup> {
      const existing = (await adminUsers().findOneByEmail(email)) as AdminUser | null;
      if (!existing) return { ok: false, reason: 'not-allowed' };
      return existing.isActive === true && existing.blocked !== true
        ? { ok: true, user: existing }
        : { ok: false, reason: 'inactive' };
    },

    /**
     * Opens an admin session the way Strapi's own login does: a refresh cookie for the admin
     * API and an access-token cookie that the admin panel reads when it loads.
     * Returns the admin panel path to redirect to.
     */
    async startAdminSession(ctx: Context, user: AdminUser): Promise<string> {
      if (strapi.config.get('admin.auth.cookie.path') || strapi.config.get('admin.auth.cookie.domain') || strapi.config.get('admin.auth.domain')) {
        throw new Error('Supabase sign-in supports only the default admin cookie path and domain');
      }
      const serverPath = pathOf('server.absoluteUrl', '/');
      const adminApiPath = `${serverPath === '/' ? '' : serverPath}/admin`;
      const adminPanelPath = pathOf('admin.absoluteUrl', '/admin');

      const sessions = strapi.sessionManager('admin');
      const { token: refreshToken } = await sessions.generateRefreshToken(String(user.id), randomUUID(), {
        type: 'session',
        metadata: { loginAt: new Date().toISOString() },
      });
      const access = await sessions.generateAccessToken(refreshToken);
      if ('error' in access) throw new Error(`Could not create an admin access token: ${access.error}`);

      const configuredSecure = strapi.config.get('admin.auth.cookie.secure');
      const secure =
        typeof configuredSecure === 'boolean' ? configuredSecure : process.env.NODE_ENV === 'production' && ctx.request.secure;
      ctx.cookies.set(REFRESH_COOKIE, refreshToken, {
        httpOnly: true,
        secure,
        overwrite: true,
        path: adminApiPath,
        sameSite: strapi.config.get('admin.auth.cookie.sameSite', 'lax') as 'lax' | 'strict' | 'none',
      });
      ctx.cookies.set(String(strapi.config.get('admin.auth.cookie.name', 'jwtToken')), access.token, {
        httpOnly: false,
        secure,
        overwrite: true,
        path: adminPanelPath,
      });

      strapi.eventHub.emit('admin.auth.success', { user: adminUsers().sanitizeUser(user), provider: 'supabase' });
      return adminPanelPath;
    },
  };
};

export type SupabaseLoginService = ReturnType<typeof service>;

export default service;
