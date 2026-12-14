import type { Core } from '@strapi/strapi';
import { registerUserAccessRoutes } from './user-access/routes';
import { allowPublicRead, PUBLIC_READ } from './utils/public-read';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * Adds the admin API behind the "User access" page (src/user-access/routes.ts).
   */
  register({ strapi }: { strapi: Core.Strapi }) {
    registerUserAccessRoutes(strapi);
  },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * Lets the Public role read what the website shows (src/utils/public-read.ts), so the website
   * needs no token and a new database, such as Railway's, needs no clicking in the admin.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const added = await allowPublicRead(strapi);
    if (added > 0) {
      strapi.log.info(`Public read access: added ${added} permissions on ${PUBLIC_READ.length} content types.`);
    }
  },
};
