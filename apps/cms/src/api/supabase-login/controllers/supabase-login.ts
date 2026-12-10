import { timingSafeEqual } from 'node:crypto';
import type { Core } from '@strapi/strapi';
import { ADMIN_ONLY_LOGIN_PATH, CSRF_COOKIE, LOGIN_PATH, sendLoginPage } from '../../../utils/supabase-login-page';
import type { AdminLookup, PasswordCheck, SupabaseLoginService } from '../services/supabase-login';

type Context = Parameters<Core.ControllerHandler>[0];

type Refusal = Extract<PasswordCheck, { ok: false }>['reason'] | Extract<AdminLookup, { ok: false }>['reason'];

const REFUSALS: Record<Refusal, { status: number; message: string }> = {
  'invalid-credentials': { status: 401, message: 'Wrong email or password.' },
  'email-not-confirmed': { status: 401, message: "Your email address isn't confirmed yet. Confirm it, then sign in again." },
  'supabase-rate-limited': { status: 429, message: 'Too many sign-ins right now. Wait a few minutes and try again.' },
  'supabase-refused': { status: 502, message: 'The sign-in service refused the sign-in. Ask an administrator to check the server log.' },
  'not-allowed': {
    status: 403,
    message: "You don't have access to the admin panel yet. Ask an administrator to grant it on the User access page.",
  },
  inactive: {
    status: 403,
    message: 'Your access to the admin panel was revoked or blocked. Ask an administrator to grant it again.',
  },
};

const csrfMatches = (ctx: Context, submitted: unknown): boolean => {
  const expected = ctx.cookies.get(CSRF_COOKIE, { signed: true });
  if (!expected || typeof submitted !== 'string') return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(submitted);
  return a.length === b.length && timingSafeEqual(a, b);
};

export default ({ strapi }: { strapi: Core.Strapi }) => {
  const service = () => strapi.service('api::supabase-login.supabase-login' as never) as unknown as SupabaseLoginService;

  const refuse = (ctx: Context, email: string, reason: Refusal) => {
    const { status, message } = REFUSALS[reason];
    sendLoginPage(ctx, status, { email, error: message });
  };

  return {
    async show(ctx: Context) {
      // The admin panel sends everyone here first. Without Supabase settings this form can't
      // work, so go straight to the admin sign-in (Strapi's own login) instead.
      if (!service().isConfigured()) return ctx.redirect(ADMIN_ONLY_LOGIN_PATH);
      sendLoginPage(ctx, 200);
    },

    async submit(ctx: Context) {
      const body = (ctx.request.body ?? {}) as Record<string, unknown>;
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!csrfMatches(ctx, body.csrf)) {
        return sendLoginPage(ctx, 403, { email, error: 'This form expired. Please sign in again.' });
      }
      if (!email || !password) {
        return sendLoginPage(ctx, 400, { email, error: 'Enter your email and password.' });
      }
      if (!service().isConfigured()) {
        return sendLoginPage(ctx, 503, {
          email,
          error: 'Member sign-in is not set up yet. Ask an administrator.',
        });
      }

      let check: PasswordCheck;
      try {
        check = await service().checkPassword(email, password);
      } catch (error) {
        strapi.log.error(`Supabase sign-in request failed: ${String(error)}`);
        return sendLoginPage(ctx, 502, { email, error: 'Could not reach the sign-in service. Try again in a moment.' });
      }
      if (!check.ok) return refuse(ctx, email, check.reason);

      const admin = await service().findAdmin(check.email);
      if (!admin.ok) return refuse(ctx, email, admin.reason);

      let adminPath: string;
      try {
        adminPath = await service().startAdminSession(ctx, admin.user);
      } catch (error) {
        strapi.log.error(`Could not open an admin session after Supabase sign-in: ${String(error)}`);
        return sendLoginPage(ctx, 500, { email, error: 'Could not open an admin session. Ask an administrator to check the server log.' });
      }

      ctx.cookies.set(CSRF_COOKIE, null, { path: LOGIN_PATH, signed: true });
      ctx.redirect(adminPath);
    },
  };
};
