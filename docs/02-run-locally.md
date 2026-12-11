# 2. Run it on your computer

Strapi and the website run directly on your computer. Strapi's database (PostgreSQL) and its photo storage (MinIO) run in Docker. One command starts all of it.

**You need:** Docker Desktop, Node 22 and pnpm 9. Run `corepack enable` once and you get the right pnpm.

## First time

Run these in the repo root:

1. Make your settings file, then fill in the 6 secrets in it. [3. Environment variables](03-env-variables.md#the-6-secrets) has a command that makes them.

   ```sh
   cp .env.example .env
   ```

2. Install the website's packages:

   ```sh
   pnpm install
   ```

3. Start everything:

   ```sh
   pnpm dev
   ```

   The first start takes a few minutes: Strapi installs its packages and builds the admin panel. Wait for **"Strapi started successfully"** in the `//:dev:cms` log.
4. Open http://localhost:1337/admin and create the first admin account. It becomes the Super Admin.
5. Fill Strapi with the website's content: `pnpm seed`. See [4. Fill Strapi with content](04-seed-content.md).

## Every day

```sh
pnpm dev
```

- It starts PostgreSQL and MinIO in Docker, then Strapi and the website, through Turborepo (`turbo.json`). Both logs show in one terminal: lines starting `//:dev:cms` are Strapi, `@repo/spy-website:dev` the website.
- **Ctrl+C** stops Strapi and the website. PostgreSQL and MinIO keep running in Docker.
- `pnpm stop` stops PostgreSQL and MinIO. Your content and photos stay.

## Addresses

| Address | What |
|---|---|
| http://localhost:3000 | The website |
| http://localhost:1337/admin | Strapi admin panel |
| http://localhost:1337/api/products | Strapi's REST API (one example) |
| http://localhost:1337/documentation | Every API endpoint (Swagger) |
| http://localhost:9010/spyderbilt/… | Uploaded photos, in MinIO |
| http://localhost:9011 | MinIO's console, to browse the photos. Login `spyderbilt` / `spyderbilt-secret` |
| http://localhost:1337/_health | Answers `204` when Strapi is up |
| `localhost:5433` | PostgreSQL, login `strapi` / `strapi`, for a database tool |

All of them can only be reached from this computer, not from other devices on your network.

## Photos in MinIO

Strapi keeps photos in MinIO, a storage server that works like Amazon S3, running in Docker. Strapi uploads to `http://localhost:9010`, and your browser loads the photos from the same address: `http://localhost:9010/spyderbilt/…`. `spyderbilt` is the bucket, which MinIO creates when it starts. The settings are the `MINIO_*` lines in `.env` ([3. Environment variables](03-env-variables.md#strapi-cms)).

**Photos you uploaded before MinIO** stay in `apps/cms/public/uploads` and stop showing on the website. To move them into MinIO:

1. Before adding the `MINIO_*` lines to `.env`, back up Strapi with its photos:

   ```sh
   mkdir -p apps/cms/exports
   pnpm cms strapi export --no-encrypt -f exports/backup
   ```

2. Copy the `MINIO_*` lines and `CMS_MEDIA_URL` from `.env.example` into `.env`, then restart `pnpm dev`.
3. Restore the backup. Strapi uploads every photo again, this time into MinIO:

   ```sh
   pnpm cms strapi import -f exports/backup.tar.gz --force
   ```

## Commands

Run them in the repo root.

| To | Run |
|---|---|
| Start everything | `pnpm dev` |
| Start only Strapi (with PostgreSQL and MinIO), or only the website | `pnpm dev:cms`, `pnpm dev:web` |
| Stop PostgreSQL and MinIO (keeps the content) | `pnpm stop` |
| Fill Strapi with the website's content | `pnpm seed` |
| Copy the root `.env` into each app | `pnpm env:sync`. The commands above already do it |
| Restart Strapi, for example after changing `.env` | Ctrl+C, then `pnpm dev` again |
| Run a Strapi command | `pnpm cms strapi <command>` |
| Add a Strapi package | `pnpm cms add <package>` |
| Type-check Strapi | `pnpm cms exec tsc --noEmit` |
| Build or lint the website | `pnpm build` (Strapi must be running), `pnpm lint` |
| Update the website's API types after a schema change | `pnpm cms:types` |
| See the PostgreSQL or MinIO log | `docker compose logs -f postgres`, `docker compose logs -f minio` |
| **Delete everything, including all content and photos** | `docker compose down -v` |

## What runs where

| Part | Runs in | Keeps its data in |
|---|---|---|
| Strapi | Your computer (`apps/cms`) | Content in PostgreSQL, photos in MinIO |
| PostgreSQL (`cms-postgres`) | Docker, on `localhost:5433` | The Docker volume `cms_postgres_data` |
| MinIO (`cms-minio`) | Docker, on `localhost:9010` | The Docker volume `cms_minio_data` |
| Website | Your computer (`next dev`) | `apps/web` |

```text
.
├── apps/cms/             Strapi
├── apps/web/             The website (Next.js)
├── docs/                 These docs
├── scripts/cms.mjs       Runs Strapi's own pnpm in apps/cms (pnpm cms …)
├── scripts/sync-env.mjs  Copies the root .env into each app
├── .env                  All settings for both apps (git ignores it)
├── .env.example          Template for .env
├── docker-compose.yml    PostgreSQL and MinIO, for local use only
├── package.json          The pnpm commands
└── turbo.json            Turborepo tasks: build, dev, lint, cms:types
```

Strapi restarts by itself when you change files in `apps/cms/src` or `apps/cms/config`.

## Rules

- **Edit only the root `.env`.** `apps/cms/.env` and `apps/web/.env.local` are copies and get overwritten.
- **Install website packages** from the repo root: `pnpm --filter ./apps/web add <package>`
- **Use `pnpm cms` for Strapi, never plain `pnpm` inside `apps/cms`.** Strapi uses pnpm 12 with its own lockfile and refuses packages published less than a day ago. Plain `pnpm` there is the root's pnpm 9, which fails or skips that rule. `pnpm cms <anything>` runs pnpm 12 in `apps/cms`: `pnpm cms add <package>`, `pnpm cms install`, `pnpm cms strapi <command>`.

## Problems

| You see | Fix |
|---|---|
| "No .env in the project root" | `cp .env.example .env`, then fill it in |
| Strapi stops with "DATABASE_URL is not set" | `pnpm env:sync`, then restart `pnpm dev` |
| You changed `.env` but Strapi still uses the old value | Restart `pnpm dev`. Strapi reads it only when it starts |
| `KnexTimeoutError`, "Timeout acquiring a connection" or `ECONNREFUSED 127.0.0.1:5433` | PostgreSQL isn't running. `docker compose up -d`, or start with `pnpm dev` |
| `Cannot find module …/pnpm.cjs` | Plain `pnpm` or `corepack` was used in `apps/cms`. Use `pnpm cms …` from the repo root |
| Strapi says port 1337 is in use | Another Strapi is running, such as an old Docker one: `docker ps`. Stop it |
| The website answers 500 and says "Could not find the Next.js package" | Run `pnpm install` in the repo root, delete `apps/web/.next`, and start again |
| `@repo/spy-website:dev` says port 3000 is in use | Another `next dev` is running. Stop it |
| Uploads fail in the Media Library | Check `docker compose ps`: `cms-minio` must be `healthy`. Then check the `//:dev:cms` log and `docker compose logs minio` |
| `cms-minio` keeps restarting, and its log says `.root_user: Permission denied` | Its volume was made by another MinIO image. Hand it to this image's user: `docker run --rm -v cms_minio_data:/d alpine chown -R 1001:1001 /d`, then `docker compose restart minio` |
| Photos uploaded before MinIO are missing on the website | They're still in `apps/cms/public/uploads`. Move them: [Photos in MinIO](#photos-in-minio) |
