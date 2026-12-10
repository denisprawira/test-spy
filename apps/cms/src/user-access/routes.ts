import type { Core } from '@strapi/strapi';
import { AccessError, createAccessService } from './access';
import { createSeederClient, type EmploymentStatus, type SeederConfig } from './seeder';

// Admin API for the "User access" page (src/admin/pages/UserAccessPage.tsx), under /admin/user-access.
// Each route needs a signed-in admin with Strapi's matching permission, which Super Admin has.

type Context = Parameters<Core.ControllerHandler>[0];
type Handler = (ctx: Context) => Promise<void>;

const DEFAULT_PAGE_SIZE = 20;

const requires = (...actions: string[]) => ({
  policies: ['admin::isAuthenticatedAdmin', { name: 'admin::hasPermissions', config: { actions } }],
});

const sendError = (ctx: Context, status: number, name: string, message: string): void => {
  ctx.status = status;
  ctx.body = { data: null, error: { status, name, message } };
};

const toPositiveInt = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const registerUserAccessRoutes = (strapi: Core.Strapi): void => {
  const access = createAccessService(strapi);
  const seeder = () => createSeederClient(strapi.config.get('supabase.seeder') as SeederConfig);
  const actorId = (ctx: Context): number => Number((ctx.state.user as { id: number }).id);

  const directoryUnavailable = (ctx: Context, error?: unknown): void => {
    if (error) strapi.log.error(`Employee directory request failed: ${String(error)}`);
    sendError(ctx, 502, 'DirectoryError', 'Could not load the employee directory. Try again in a moment.');
  };

  const directoryNotConfigured = (ctx: Context): void =>
    sendError(ctx, 503, 'NotConfigured', 'Set SUPABASE_SEEDER_URL and SUPABASE_SEEDER_API_KEY in the root .env (on Railway: the cms service variables), then restart Strapi.');

  // Refusals from the access service and Strapi's own validation become 400s with their message.
  const handle = (handler: Handler): Handler => async (ctx) => {
    try {
      await handler(ctx);
    } catch (error) {
      const isRefusal =
        error instanceof AccessError || (error instanceof Error && ['ApplicationError', 'ValidationError'].includes(error.name));
      if (!isRefusal) throw error;
      sendError(ctx, 400, 'ValidationError', (error as Error).message);
    }
  };

  const listPeople: Handler = async (ctx) => {
    if (!seeder().isConfigured()) return directoryNotConfigured(ctx);
    const { page, pageSize, search, searchBy, status } = ctx.query;
    const statusFilter: EmploymentStatus | undefined =
      status === 'all' ? undefined : status === 'Resigned' ? 'Resigned' : 'Active';

    let result;
    try {
      result = await seeder().listPeople({
        page: toPositiveInt(page, 1),
        pageSize: toPositiveInt(pageSize, DEFAULT_PAGE_SIZE),
        search: typeof search === 'string' ? search.slice(0, 100) : undefined,
        searchBy: searchBy === 'email' ? 'email' : 'name',
        status: statusFilter,
      });
    } catch (error) {
      return directoryUnavailable(ctx, error);
    }

    const accessByEmail = await access.accessByEmail(result.people.map((person) => person.email));
    ctx.body = {
      data: result.people.map((person) => ({ ...person, access: accessByEmail[person.email] ?? null })),
      meta: { page: result.page, pageCount: result.pageCount, total: result.total },
    };
  };

  const listRoles: Handler = async (ctx) => {
    ctx.body = { data: await access.listRoles() };
  };

  const grant: Handler = async (ctx) => {
    if (!seeder().isConfigured()) return directoryNotConfigured(ctx);
    const { email, roleId } = (ctx.request.body ?? {}) as { email?: unknown; roleId?: unknown };
    if (typeof email !== 'string' || !email.trim()) throw new AccessError('Choose a person to grant access to.');
    const role = toPositiveInt(roleId, 0);
    if (!role) throw new AccessError('Choose a role.');

    let person;
    try {
      person = await seeder().findByEmail(email);
    } catch (error) {
      return directoryUnavailable(ctx, error);
    }
    if (!person) throw new AccessError('This email is not in the employee directory.');
    if (person.resigned) throw new AccessError(`${person.name || person.email} has resigned, so they cannot be given access.`);

    ctx.body = { data: await access.grant({ email: person.email, name: person.name, roleId: role, actorId: actorId(ctx) }) };
  };

  const revoke: Handler = async (ctx) => {
    const { email } = (ctx.request.body ?? {}) as { email?: unknown };
    if (typeof email !== 'string' || !email.trim()) throw new AccessError('Choose a person to revoke.');
    await access.revoke({ email, actorId: actorId(ctx) });
    ctx.body = { data: { revoked: true } };
  };

  const giveRoleContentAccess: Handler = async (ctx) => {
    const roleId = toPositiveInt(ctx.params.id, 0);
    if (!roleId) throw new AccessError('That role does not exist.');
    ctx.body = { data: { added: await access.giveRoleContentAccess(roleId) } };
  };

  const routes: Array<Omit<Core.Route, 'info'>> = [
    { method: 'GET', path: '/user-access/people', handler: handle(listPeople), config: requires('admin::users.read') },
    { method: 'GET', path: '/user-access/roles', handler: handle(listRoles), config: requires('admin::roles.read') },
    {
      method: 'POST',
      path: '/user-access/grant',
      handler: handle(grant),
      config: requires('admin::users.create', 'admin::users.update'),
    },
    { method: 'POST', path: '/user-access/revoke', handler: handle(revoke), config: requires('admin::users.update') },
    {
      method: 'POST',
      path: '/user-access/roles/:id/content-access',
      handler: handle(giveRoleContentAccess),
      config: requires('admin::roles.update'),
    },
  ];

  strapi.server.routes({
    type: 'admin',
    prefix: '/admin',
    routes: routes.map((route) => ({ ...route, info: { type: 'admin' } })),
  });
};
