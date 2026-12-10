import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Server => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  // Public address, such as https://cms-production.up.railway.app. Set on Railway, empty locally.
  ...(env('PUBLIC_URL') ? { url: env('PUBLIC_URL') } : {}),
  // In production (Railway), HTTPS ends at Railway's proxy. Trusting its forwarded headers tells
  // Strapi the request was HTTPS, which the admin login needs to set its secure cookie.
  proxy: { koa: env('NODE_ENV') === 'production' },
  app: {
    keys: env.array('APP_KEYS')!,
  },
  webhooks: {
    populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false),
  },
  // Native Strapi MCP server at /mcp. Clients authenticate with an admin token
  // (Settings → Admin tokens) and are limited to the token owner's permissions.
  mcp: {
    enabled: env.bool('MCP_ENABLED', true),
  },
});

export default config;
