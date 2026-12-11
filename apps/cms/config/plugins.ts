import type { Core } from "@strapi/strapi";

const allowedMediaTypes = [
  "image/*",
  "video/*",
  "audio/*",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.*",
  "text/plain",
  "text/csv",
];

const deniedTypes = [
  "image/svg+xml",
  "application/vnd.microsoft.portable-executable",
  "application/x-msdownload",
  "application/x-msdos-program",
  "application/x-executable",
  "application/x-dosexec",
  "application/x-sh",
  "text/x-shellscript",
  "application/x-mach-binary",
];

const config = ({
  env,
}: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  "users-permissions": {
    config: {
      jwtManagement: "refresh",
      sessions: {
        httpOnly: true,
      },
    },
  },
  upload: {
    config: {
      // Media is saved in public/uploads and served by Strapi at /uploads (on Railway, a volume is
      // mounted there). Optional: set the MINIO_* variables to use S3-compatible storage instead.
      ...(env("MINIO_ENDPOINT")
        ? {
            provider: "aws-s3",
            providerOptions: {
              // Each photo's link: the endpoint plus the bucket, e.g. http://localhost:9010/spyderbilt/x.png.
              // Browsers load photos from there too, so MINIO_ENDPOINT must be an address they can open.
              baseUrl: `${new URL(env("MINIO_ENDPOINT", "")).origin}/${env("MINIO_BUCKET", "")}`,
              s3Options: {
                // Address Strapi uploads to.
                endpoint: env("MINIO_ENDPOINT"),
                region: env("MINIO_REGION", "us-east-1"),
                forcePathStyle: true,
                credentials: {
                  accessKeyId: env("MINIO_ACCESS_KEY"),
                  secretAccessKey: env("MINIO_SECRET_KEY"),
                },
                params: {
                  Bucket: env("MINIO_BUCKET"),
                },
              },
            },
            actionOptions: {
              upload: {},
              uploadStream: {},
              delete: {},
            },
          }
        : {}),
      security: {
        allowedTypes: allowedMediaTypes,
        deniedTypes,
      },
    },
  },
  // Swagger UI for the content API at /documentation (Settings → Documentation in the admin panel).
  // The spec is regenerated at each start into src/extensions/documentation/documentation/1.0.0/full_documentation.json.
  documentation: {
    enabled: true,
    config: {
      info: {
        version: "1.0.0",
        title: "CMS content API",
        description: "REST API for the website. Send an API token as `Authorization: Bearer <token>`.",
      },
    },
  },
  // Dev-only: the MCP endpoints have no auth (IP allowlist only, localhost by default).
  // The plugin authors say it must never run in production.
  mcp: {
    enabled: env("NODE_ENV", "development") === "development",
    config: {
      session: {
        type: "memory",
      },
    },
  },
});

export default config;
