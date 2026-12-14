import type { Core, UID } from '@strapi/strapi';

/** What the website reads. Visitors (Strapi's Public role) may read these through the REST API, never write them. */
export const PUBLIC_READ: UID.ContentType[] = [
  'api::colour.colour',
  'api::collection.collection',
  'api::shop-category.shop-category',
  'api::product.product',
  'api::lookbook.lookbook',
  'api::site-setting.site-setting',
  'api::home-page.home-page',
  'api::about-page.about-page',
];

/**
 * Lets the Public role call `find` on PUBLIC_READ, and `findOne` on the collection types among them
 * (single types have no findOne), so the website can read without a token. Runs on every start
 * (bootstrap in src/index.ts), so a new database, such as Railway's, needs no clicking in the admin.
 * Keeps permissions already given and never removes any. Returns how many it added.
 */
export const allowPublicRead = async (strapi: Core.Strapi): Promise<number> => {
  const permissions = strapi.db.query('plugin::users-permissions.permission');
  const role = (await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } })) as { id: number } | null;
  if (!role) throw new Error('Users & Permissions has no Public role, so the website cannot be given read access');

  let added = 0;
  for (const uid of PUBLIC_READ) {
    const actions = strapi.contentType(uid).kind === 'singleType' ? ['find'] : ['find', 'findOne'];
    for (const action of actions.map((name) => `${uid}.${name}`)) {
      if (await permissions.findOne({ where: { action, role: role.id } })) continue;
      await permissions.create({ data: { action, role: role.id } });
      added += 1;
    }
  }
  return added;
};
