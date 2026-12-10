// Admin sign-in with a Supabase email and password, served at /api/supabase-login.
// See docs/09-supabase-admin-login.md.
export default {
  routes: [
    {
      method: 'GET',
      path: '/supabase-login',
      handler: 'supabase-login.show',
      config: { auth: false },
    },
    {
      method: 'POST',
      path: '/supabase-login',
      handler: 'supabase-login.submit',
      config: {
        auth: false,
        // Same limiter as Strapi's own admin login: 5 attempts per 5 minutes per email and IP address.
        middlewares: ['api::supabase-login.rate-limit-page', 'admin::rateLimit'],
      },
    },
  ],
};
