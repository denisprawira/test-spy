# 2. Run it on your computer

Strapi and its database run in Docker. The website runs directly on your computer. One command starts both.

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

   The first start takes a few minutes: Strapi installs its packages inside Docker and builds the admin panel. Wait for **"Strapi started successfully"** in the `[cms]` log.
4. Open http://localhost:1337/admin and create the first admin account. It becomes the Super Admin.
5. Fill Strapi with the website's content: `pnpm seed`. See [4. Fill Strapi with content](04-seed-content.md).

## Every day

```sh
pnpm dev
```

- It shows two logs in one terminal: `[cms]` is Strapi, `[web]` is the website.
- **Ctrl+C** stops the website. Strapi keeps running in Docker, so the next start is instant.
- `pnpm stop` stops Strapi and its database. Your content stays.

## Addresses

| Address | What |
|---|---|
| http://localhost:3000 | The website |
| http://localhost:1337/admin | Strapi admin panel |
| http://localhost:1337/api/products | Strapi's REST API (one example) |
| http://localhost:1337/documentation | Every API endpoint (Swagger) |
| http://localhost:1337/uploads/… | Uploaded photos |
| http://localhost:1337/_health | Answers `204` when Strapi is up |

Strapi can only be reached from this computer, not from other devices on your network.

## Commands

Run them in the repo root.

| To | Run |
|---|---|
| Start Strapi and the website | `pnpm dev` |
| Start only Strapi, or only the website | `pnpm dev:cms`, `pnpm dev:web` |
| Stop Strapi (keeps the content) | `pnpm stop` |
| Fill Strapi with the website's content | `pnpm seed` |
| Copy the root `.env` into each app | `pnpm env:sync`. The commands above already do it |
| Restart Strapi, for example after changing `.env` | `pnpm env:sync && docker compose restart strapi` |
| See Strapi's log | `docker compose logs -f strapi` |
| Build or lint the website | `pnpm build` (Strapi must be running), `pnpm lint` |
| Update the website's API types after a schema change | `pnpm cms:types` |
| Run a Strapi command | `docker compose exec strapi pnpm strapi <command>` |
| **Delete everything, including all content** | `docker compose down -v` |

## What runs where

| Part | Runs in | Keeps its data in |
|---|---|---|
| Strapi (`cms-strapi`) | Docker | Code in `apps/cms`. Photos in `apps/cms/public/uploads` |
| PostgreSQL (`cms-postgres`) | Docker. Only Strapi can reach it | The Docker volume `cms_postgres_data` |
| Website | Your computer (`next dev`) | `apps/web` |

```text
.
├── apps/cms/             Strapi
├── apps/web/             The website (Next.js)
├── docs/                 These docs
├── scripts/sync-env.mjs  Copies the root .env into each app
├── .env                  All settings for both apps (git ignores it)
├── .env.example          Template for .env
├── docker-compose.yml    Strapi and PostgreSQL, for local use only
└── package.json          The pnpm commands
```

Strapi restarts by itself when you change files in `apps/cms/src` or `apps/cms/config`.

## Rules

- **Edit only the root `.env`.** `apps/cms/.env` and `apps/web/.env.local` are copies and get overwritten.
- **Don't start Strapi outside Docker**, for example with `pnpm develop` inside `apps/cms`. It can't reach the database from there.
- **Install website packages** from the repo root: `pnpm --filter ./apps/web add <package>`
- **Install Strapi packages inside Docker**, never with pnpm on your computer:

  ```sh
  docker compose stop strapi
  docker compose run --rm --no-deps strapi sh -c 'corepack enable && pnpm add <package>'
  docker compose up -d strapi
  ```

  Strapi uses pnpm 12 and refuses packages published less than a day ago. pnpm on your computer skips that rule, and Strapi then fails to start.

## Problems

| You see | Fix |
|---|---|
| "No .env in the project root" | `cp .env.example .env`, then fill it in |
| Strapi stops with "DATABASE_URL is not set" | `pnpm env:sync && docker compose restart strapi` |
| You changed `.env` but Strapi still uses the old value | `pnpm env:sync && docker compose restart strapi`. Strapi reads it only when it starts |
| Strapi keeps restarting with `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` | A Strapi package was installed on your computer. Redo it inside Docker: `docker compose run --rm --no-deps strapi sh -c 'corepack enable && pnpm update <package>'` |
| `KnexTimeoutError` or "Timeout acquiring a connection" | Strapi was started outside Docker. Use `pnpm dev` |
| The website answers 500 and says "Could not find the Next.js package" | Run `pnpm install` in the repo root, delete `apps/web/.next`, and start again |
| `[web]` says port 3000 is in use | Another `next dev` is running. Stop it |
| Uploads fail in the Media Library | Check `docker compose logs strapi`. `apps/cms/public/uploads` must be writable |
