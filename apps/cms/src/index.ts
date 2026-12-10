import type { Core } from '@strapi/strapi';
import { registerUserAccessRoutes } from './user-access/routes';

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
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap(/* { strapi }: { strapi: Core.Strapi } */) {},
};
