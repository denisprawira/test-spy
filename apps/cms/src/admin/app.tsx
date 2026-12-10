import type { StrapiApp } from '@strapi/strapi/admin';
import { Key } from '@strapi/icons';
import { setUpLoginChoice } from './login-choice';

export default {
  config: {
    locales: [],
    // Strapi's login page is the "Admin sign-in"; the Supabase page is the "Member sign-in".
    // The title is shared with the registration page, so it stays general.
    translations: {
      en: {
        'Auth.form.welcome.title': 'Welcome!',
        'Auth.form.welcome.subtitle': 'Admin sign-in',
      },
    },
  },
  register(app: StrapiApp) {
    // "User access": grant people from the employee directory admin sign-in through Supabase.
    // The page's API is in src/user-access/routes.ts.
    app.addMenuLink({
      to: 'user-access',
      icon: Key,
      intlLabel: { id: 'user-access.menu', defaultMessage: 'User access' },
      Component: () => import('./pages/UserAccessPage'),
      permissions: [{ action: 'admin::users.read', subject: null }],
    });
  },
  bootstrap() {
    // Signing in starts at the Supabase page, with links between it and Strapi's own login.
    setUpLoginChoice();
  },
};
