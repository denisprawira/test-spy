import type { Core } from '@strapi/strapi';

export default ({ env }: Core.Config.Shared.ConfigParams) => ({
  // Supabase project used for admin sign-in at /api/supabase-login (src/api/supabase-login).
  // Both values are public: the anon (or publishable) key is meant for browsers.
  url: env('SUPABASE_URL', '').replace(/\/+$/, ''),
  anonKey: env('SUPABASE_ANON_KEY', ''),
  // Employee directory listed on the admin "User access" page (src/user-access).
  // The API key is secret: only the Strapi server uses it.
  seeder: {
    url: env('SUPABASE_SEEDER_URL', '').replace(/\/+$/, ''),
    apiKey: env('SUPABASE_SEEDER_API_KEY', ''),
  },
});
