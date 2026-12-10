import type { Core } from '@strapi/strapi';

// Admin access for people from the employee directory: who has a Strapi admin account,
// granting and revoking it, and giving a role access to the content types.
// Changes go through Strapi's own admin user and role services, so their safety checks apply
// (for example, the last Super Admin cannot be demoted).

const SUPER_ADMIN_CODE = 'strapi-super-admin';
const CONTENT_READ_ACTION = 'plugin::content-manager.explorer.read';

export type Access = { userId: number; active: boolean; roles: Array<{ id: number; name: string }> };

export type RoleSummary = {
  id: number;
  name: string;
  isSuperAdmin: boolean;
  contentTypesWithAccess: number;
  contentTypesTotal: number;
};

type RoleRow = { id: number; name: string; code: string };
type AdminUserRow = { id: number; email: string; isActive?: boolean; blocked?: boolean; roles?: RoleRow[] };
type PermissionRow = {
  action: string;
  subject: string | null;
  properties?: unknown;
  actionParameters?: unknown;
  role?: { id: number } | null;
};

/** A refusal the admin should see as is (shown as a 400 error). */
export class AccessError extends Error {}

export const createAccessService = (strapi: Core.Strapi) => {
  const adminUsers = () => strapi.service('admin::user');
  const apiContentTypes = (): string[] => Object.keys(strapi.contentTypes).filter((uid) => uid.startsWith('api::'));

  const findRole = async (roleId: number): Promise<RoleRow> => {
    const role = (await strapi.db.query('admin::role').findOne({ where: { id: roleId } })) as RoleRow | null;
    if (!role) throw new AccessError('That role does not exist.');
    return role;
  };

  const toAccess = (row: AdminUserRow): Access => ({
    userId: row.id,
    active: row.isActive === true && row.blocked !== true,
    roles: (row.roles ?? []).map(({ id, name }) => ({ id, name })),
  });

  const service = {
    /** Strapi admin accounts for these emails, keyed by lower-case email. */
    async accessByEmail(emails: string[]): Promise<Record<string, Access>> {
      const wanted = [...new Set(emails.map((email) => email.toLowerCase()).filter(Boolean))];
      if (wanted.length === 0) return {};
      const rows = (await strapi.db.query('admin::user').findMany({
        where: { email: { $in: wanted } },
        populate: ['roles'],
      })) as AdminUserRow[];
      return Object.fromEntries(rows.map((row) => [row.email.toLowerCase(), toAccess(row)]));
    },

    /** Every admin role, with how many of the site's content types it can open. */
    async listRoles(): Promise<RoleSummary[]> {
      const roles = (await strapi.db.query('admin::role').findMany({ orderBy: { id: 'asc' } })) as RoleRow[];
      const readPermissions = (await strapi.db.query('admin::permission').findMany({
        where: { action: CONTENT_READ_ACTION, subject: { $startsWith: 'api::' } },
        populate: ['role'],
      })) as PermissionRow[];

      const readable = new Map<number, Set<string>>();
      for (const permission of readPermissions) {
        if (!permission.role || !permission.subject) continue;
        const subjects = readable.get(permission.role.id) ?? new Set<string>();
        subjects.add(permission.subject);
        readable.set(permission.role.id, subjects);
      }

      const contentTypes = apiContentTypes();
      return roles.map((role) => ({
        id: role.id,
        name: role.name,
        isSuperAdmin: role.code === SUPER_ADMIN_CODE,
        contentTypesWithAccess: contentTypes.filter((uid) => readable.get(role.id)?.has(uid)).length,
        contentTypesTotal: contentTypes.length,
      }));
    },

    /**
     * Gives a role every permission Super Admin has on the site's content types (create, read,
     * update, delete and publish, all fields) that the role does not have yet.
     * Super Admin's permissions are rebuilt by Strapi at each start, so they are always complete.
     * Returns how many permissions were added.
     */
    async giveRoleContentAccess(roleId: number): Promise<number> {
      const role = await findRole(roleId);
      if (role.code === SUPER_ADMIN_CODE) throw new AccessError('Super Admin already has access to all content.');

      const [source, current] = (await Promise.all([
        strapi.db.query('admin::permission').findMany({ where: { role: { code: SUPER_ADMIN_CODE }, subject: { $startsWith: 'api::' } } }),
        strapi.db.query('admin::permission').findMany({ where: { role: { id: roleId }, subject: { $startsWith: 'api::' } } }),
      ])) as [PermissionRow[], PermissionRow[]];

      const existing = new Set(current.map((permission) => `${permission.action}|${permission.subject}`));
      const missing = source
        .filter((permission) => !existing.has(`${permission.action}|${permission.subject}`))
        .map(({ action, subject, properties, actionParameters }) => ({ action, subject, properties, actionParameters, conditions: [] }));

      if (missing.length > 0) await strapi.service('admin::role').addPermissions(roleId, missing);
      return missing.length;
    },

    /**
     * Lets this person sign in to the admin panel with the given role: creates their admin
     * account (without a Strapi password, so they sign in through Supabase), or reactivates it
     * and replaces its roles.
     */
    async grant({ email, name, roleId, actorId }: { email: string; name: string; roleId: number; actorId: number }): Promise<Access> {
      await findRole(roleId);
      const normalizedEmail = email.toLowerCase();
      const existing = (await adminUsers().findOneByEmail(normalizedEmail)) as AdminUserRow | null;

      if (existing) {
        if (existing.id === actorId) throw new AccessError('You cannot change your own access here.');
        await adminUsers().updateById(existing.id, { roles: [roleId], isActive: true, blocked: false });
      } else {
        const [firstname, ...rest] = (name || normalizedEmail.split('@')[0]).split(/\s+/);
        await adminUsers().create({
          email: normalizedEmail,
          firstname,
          lastname: rest.join(' ') || null,
          roles: [roleId],
          isActive: true,
          registrationToken: null,
        });
      }

      const access = (await service.accessByEmail([normalizedEmail]))[normalizedEmail];
      if (!access) throw new Error(`Admin account for a granted email was not found after saving`);
      return access;
    },

    /** Deactivates this person's admin account and ends their sessions straight away. */
    async revoke({ email, actorId }: { email: string; actorId: number }): Promise<void> {
      const existing = (await adminUsers().findOneByEmail(email.toLowerCase())) as AdminUserRow | null;
      if (!existing) throw new AccessError('This person has no admin account.');
      if (existing.id === actorId) throw new AccessError('You cannot revoke your own access.');

      await adminUsers().updateById(existing.id, { isActive: false });
      await strapi.sessionManager('admin').invalidateRefreshToken(String(existing.id));
    },
  };

  return service;
};
