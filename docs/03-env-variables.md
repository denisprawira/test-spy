# 3. Environment variables

## How it works

All settings for both apps live in **one file: `.env` in the repo root**. Git ignores it. `.env.example` is the template.

The file has one section per app:

```sh
# [cms]
DATABASE_URL=...                    # Strapi's settings
# [web]
CMS_URL=http://localhost:1337/api   # the website's settings
```

`pnpm env:sync` copies each section into the file its app reads. `pnpm dev` runs it for you.

| Section | Copied to | Read by |
|---|---|---|
| `[cms]` | `apps/cms/.env` | Strapi |
| `[web]` | `apps/web/.env.local` | The website |

- **Edit only the root `.env`.** The copies are overwritten every time.
- **After a change**, restart `pnpm dev`. It copies the file again, and Strapi reads it only when it starts.
- **Railway doesn't read these files.** There you set the variables per service, in its dashboard. See [5. Deploy to Railway](05-deploy-railway.md).

## Strapi (`[cms]`)

| Variable | What it is for | Local value | Railway value |
|---|---|---|---|
| `HOST` | The address Strapi listens on | `127.0.0.1`, so only this computer can reach it: the dev-only MCP plugin has no login | Don't set |
| `PORT` | Strapi's port | `1337` (also the default) | Don't set. Railway sets it |
| `NODE_ENV` | Production mode. Makes the admin login work behind Railway's HTTPS, and turns off a plugin meant for development only | Don't set | `production` |
| `PUBLIC_URL` | Strapi's public address | Don't set | `https://${{RAILWAY_PUBLIC_DOMAIN}}` |
| `DATABASE_URL` | The database, as `postgres://user:password@host:port/database` | `postgres://strapi:strapi@localhost:5433/strapi` | `${{Postgres.DATABASE_URL}}` |
| `APP_KEYS` and 5 more | Secrets. See [The 6 secrets](#the-6-secrets) | Your own | New ones, never your local ones |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Optional: the member sign-in. Copy them from Supabase → **Project Settings → API Keys** | From Supabase | Same values |
| `SUPABASE_SEEDER_URL`, `SUPABASE_SEEDER_API_KEY` | Optional: the employee directory for the User access page. Ask whoever runs the directory | From the directory | Same values |
| `STRAPI_MCP_TOKEN` | Optional. Strapi doesn't read it: it's just a place to keep the token you give Claude Code ([6. Add and edit content](06-add-content.md#with-claude-code)) | Your admin token | Don't set |
| `MINIO_ENDPOINT` | Where Strapi uploads photos, and where browsers load them from (plus `/` and the bucket). With the 4 `MINIO_*` set, photos go to MinIO; without them, to `apps/cms/public/uploads` | `http://localhost:9010` | Optional: `https://${{Bucket.MINIO_PUBLIC_HOST}}` ([step 1b](05-deploy-railway.md#step-1b-minio-optional)) |
| `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` | MinIO's login | `spyderbilt`, `spyderbilt-secret` | `${{Bucket.MINIO_ROOT_USER}}`, `${{Bucket.MINIO_ROOT_PASSWORD}}` |
| `MINIO_BUCKET` | The bucket the photos go in | `spyderbilt` | `spyderbilt` |

- **`${{…}}`** is a Railway reference. Railway fills in the real value: the database address, or the domain you generate for the service.
- **The local database login**, `strapi` / `strapi`, is set in `docker-compose.yml`. PostgreSQL only listens on this computer, so a simple password is fine.
- **The local MinIO login and bucket**, `spyderbilt` / `spyderbilt-secret` and `spyderbilt`, are set in `docker-compose.yml` too. MinIO only listens on this computer.

## Website (`[web]`)

| Variable | What it is for | Local value | Railway value |
|---|---|---|---|
| `CMS_URL` | Strapi's API | `http://localhost:1337/api` | `https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/api` |
| `CMS_MEDIA_URL` | Where Strapi's photos are | `http://localhost:9010/spyderbilt/` (MinIO). Without MinIO: `http://localhost:1337/uploads/` | `https://${{cms.RAILWAY_PUBLIC_DOMAIN}}/uploads/`. With MinIO: `https://${{Bucket.MINIO_PUBLIC_HOST}}/spyderbilt/` |
| `CMS_TOKEN` | Optional: a read-only Strapi API token (Strapi → **Settings → API Tokens**). Empty is fine, because anyone can read the API | Empty | Don't set |

`CMS_MEDIA_URL` is read when the website starts or builds. After changing it, restart `pnpm dev`, or redeploy `web` on Railway.

**Adding a website variable?** Also add its name to `env` in `turbo.json`. `pnpm build` runs through Turborepo, which only passes on the variables listed there, so on Railway an unlisted one is missing during the build.

## The 6 secrets

`APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY`

They are random text that only Strapi uses, so its logins and tokens can't be faked. Nobody gives them to you: you make them.

| Secret | What it protects | Without it | If you change it later |
|---|---|---|---|
| `APP_KEYS` | Signs Strapi's cookies. Takes 4 values, comma-separated | Strapi won't start | Admins are logged out |
| `ADMIN_JWT_SECRET` | Signs admin panel logins | Strapi won't start | Admins are logged out |
| `API_TOKEN_SALT` | Stores API tokens safely | Strapi won't start | Every API token stops working |
| `JWT_SECRET` | Signs website-user logins (`/api/auth/local`). The site has none, but Strapi needs it | Won't start on Railway. Locally, Strapi makes one | Those users are logged out |
| `TRANSFER_TOKEN_SALT` | Stores transfer tokens safely. You need one to copy content to Railway | `strapi transfer` is turned off | Transfer tokens stop working |
| `ENCRYPTION_KEY` | Lets the admin panel show an API token again later | Tokens are shown only once | Old tokens can't be shown again, but still work |

**To make them**, run this in Terminal. It copies all 6 lines to your clipboard without showing them:

```sh
{
  echo "APP_KEYS=$(for i in 1 2 3 4; do openssl rand -base64 24; done | paste -sd, -)"
  for k in API_TOKEN_SALT ADMIN_JWT_SECRET TRANSFER_TOKEN_SALT JWT_SECRET ENCRYPTION_KEY; do echo "$k=$(openssl rand -base64 24)"; done
} | pbcopy && echo "Copied 6 secrets to the clipboard"
```

Then paste them over the `change-me` lines in `.env`, or into Railway's **Raw Editor**.

- Use different secrets locally and on Railway.
- Once Railway is live, don't change them without a reason.

## On Railway, in short

| Service | Required | Optional |
|---|---|---|
| `cms` | 9: `NODE_ENV`, `PUBLIC_URL`, `DATABASE_URL` and the 6 secrets | The 4 `SUPABASE_*`; 4 `MINIO_*` for [photos in MinIO](05-deploy-railway.md#step-1b-minio-optional) |
| `web` | 2: `CMS_URL`, `CMS_MEDIA_URL` | `CMS_TOKEN` |

## Also read, but not in `.env`

Strapi also reads these. Their defaults are fine, so `.env` leaves them out:

| Variable | Default | What it does |
|---|---|---|
| `MCP_ENABLED` | On | Strapi's MCP server for Claude Code, at `/mcp` |
| `MINIO_REGION` | `us-east-1` | MinIO ignores it |
| `FLAG_NPS`, `FLAG_PROMOTE_EE`, `FLAG_DOC_LINKS` | On | Admin panel extras: surveys, Enterprise ads, links to Strapi's docs |
| `WEBHOOKS_POPULATE_RELATIONS` | Off | Adds related entries to webhook messages |
