import type { Core } from '@strapi/strapi';

// Origin of MinIO (MINIO_ENDPOINT, e.g. http://localhost:9010), which photo links point to (see the
// upload config in plugins.ts), so the admin panel may show media from it.
const mediaOrigins = (endpoint?: string): string[] => (endpoint ? [new URL(endpoint).origin] : []);

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'https://market-assets.strapi.io',
            ...mediaOrigins(env('MINIO_ENDPOINT')),
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            ...mediaOrigins(env('MINIO_ENDPOINT')),
          ],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  'strapi::cors',
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
