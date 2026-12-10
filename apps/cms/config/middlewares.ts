import type { Core } from '@strapi/strapi';

// Origin of the MinIO public URL (e.g. http://localhost:9010), so the admin panel may show media from it.
const mediaOrigins = (publicUrl?: string): string[] => (publicUrl ? [new URL(publicUrl).origin] : []);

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
            ...mediaOrigins(env('MINIO_PUBLIC_URL')),
          ],
          'media-src': ["'self'", 'data:', 'blob:', ...mediaOrigins(env('MINIO_PUBLIC_URL'))],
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
