# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A pnpm monorepo for the Spyderbilt brand site. The site presents the range; it doesn't sell it (no prices or cart, "Find it at Planet Surf" links out).

- `apps/cms`: Strapi 5 with PostgreSQL. Runs in Docker.
- `apps/web`: Next.js 16 (App Router, React 19, Tailwind 4). Runs on the host and reads Strapi's REST API.

`docs/` is the team documentation, numbered in reading order (01–09). It is kept in sync with the code: read the relevant doc before changing setup, env, deploy, schema or sign-in, and update it when you change what it describes.

## Commands

Run from the repo root.

| Command | What it does |
|---|---|
| `pnpm dev` | Syncs env, starts Strapi + Postgres in Docker and `next dev`. Web on :3000, admin on :1337/admin |
| `pnpm dev:cms`, `pnpm dev:web` | One side only |
| `pnpm stop` | Stops the containers; data stays |
| `pnpm seed` | Fills Strapi with the site's content (runs inside the container) |
| `pnpm lint` | ESLint on `apps/web` |
| `pnpm build` | Builds `apps/web`, which is also its type check. **Strapi must be running**: the build loads every page from it |
| `pnpm cms:types` | Regenerates `apps/web/lib/cms/schema.d.ts` from Strapi's OpenAPI spec |
| `docker compose exec strapi node_modules/.bin/tsc --noEmit` | Type-checks Strapi |
| `docker compose exec strapi pnpm strapi <command>` | Any Strapi CLI command |
| `docker compose logs -f strapi` | Strapi's log |

There is no test suite. Verify website changes with `pnpm lint` and `pnpm build`.

## Rules that break things when ignored

- **Strapi's packages are installed only inside its container.** It uses pnpm 12 with a minimum-release-age policy and its own lockfile, and `apps/cms` is excluded from the root workspace. Never run pnpm in `apps/cms` on the host: Strapi then crash-loops with `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`. To add one:
  ```sh
  docker compose stop strapi
  docker compose run --rm --no-deps strapi sh -c 'corepack enable && pnpm add <package>'
  docker compose up -d strapi
  ```
- **Don't start Strapi outside Docker** (`pnpm develop` in `apps/cms`): it can't reach Postgres.
- **Website packages** install from the root: `pnpm --filter ./apps/web add <package>`.
- **Edit only the root `.env`.** It has `# [cms]` and `# [web]` sections; `pnpm env:sync` (`scripts/sync-env.mjs`) copies them to `apps/cms/.env` and `apps/web/.env.local`, which get overwritten. Strapi reads env only at start: `pnpm env:sync && docker compose restart strapi`.
- **Next.js 16.5 differs from training data.** Per `apps/web/AGENTS.md`, read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing Next code. `next dev` re-adds the block in `AGENTS.md`; commit it rather than removing it.

## Architecture

### How the website reads Strapi

- **Typed client.** `apps/web/lib/cms/client.ts` is an `openapi-fetch` client over `schema.d.ts`, with its own query serializer because Strapi needs deeply nested `populate` (dynamic zones use `on` fragments).
- **Type chain.** Strapi rewrites `apps/cms/src/extensions/documentation/documentation/1.0.0/full_documentation.json` on every start, so it often shows as modified in git. `pnpm cms:types` turns it into `apps/web/lib/cms/schema.d.ts` (generated, never edit). A field mismatch fails `pnpm build` instead of a page.
- **Loaders.** `lib/cms/catalog.ts` (`getCatalog()`) and `lib/cms/pages.ts` (`getHomePage()`) are server-only. They map Strapi's shapes onto the site's own types in `lib/catalog.ts`. Server components call `getCatalog()`; client components get the same object from `useCatalog()` in `components/site/CatalogProvider.tsx`.
- **Caching.** `cacheComponents` is on. Loaders are `"use cache"` with `cacheTag("cms")` and `cmsCacheLife()`. Don't set `stale` or `expire` below 5 minutes: Next then treats the data as per-request and dev shows a "Blocking Route" error. There's no publish webhook yet, so production updates within about a minute.
- **Not wired yet.** The about and lookbook pages, SEO fields and most site settings still take their content from the components, even though Strapi holds it. `docs/07-website-and-strapi.md` lists exactly what is and isn't connected.
- `next.config.ts` allows remote images only from `CMS_MEDIA_URL`.

### Strapi (`apps/cms`)

- **The schema is code:** `src/api/<name>/content-types/<name>/schema.json` and `src/components/<category>/<name>.json`. 8 content types: Product, Collection, Shop category, Lookbook, Colour (no drafts), and the single types Site settings, Home page and About page. `docs/08-strapi-schema.md` is the field reference.
- **Changing the schema** has a checklist in `docs/08-strapi-schema.md`. Never rename or delete a field that has content: Strapi treats a rename as a new field and the data is lost. Afterwards run `pnpm cms:types`, and update the seeder and `docs/08`.
- **Seeder** (`scripts/seed/index.mts`) boots Strapi programmatically and reads `apps/web/lib/data.ts` and `apps/web/public/images`, which docker-compose mounts read-only at `/web`. That's why it only runs locally; Railway gets content via `strapi transfer` (`docs/05`). `pages.mts` holds page copy transcribed from the web components, shaped by `types.mts`. Re-runs are safe but overwrite seeded entries (matched by slug, colour name or photo filename). It also gives the Public role `find`/`findOne` on the 8 types, which is how the website reads without a token.
- **Custom admin sign-in.** A Supabase-backed member sign-in (`src/api/supabase-login/`, `src/utils/supabase-login-page.ts`) sits beside Strapi's own login. `src/admin/login-choice.ts` sends signed-out users to it. The User access page (`src/admin/pages/UserAccessPage.tsx` with the API in `src/user-access/`, registered in `src/index.ts`) grants employees from an external directory a Strapi admin role. Details in `docs/09`.
- **Plugins** (`config/plugins.ts`): documentation (Swagger at `/documentation`), upload (local `public/uploads`, or S3 when `MINIO_*` is set), and a community MCP plugin that only runs in development and has no auth.
- **Content via MCP.** Strapi's own MCP server at `http://localhost:1337/mcp` takes an admin token (not an API token); see `docs/06`. It edits content, not the schema. Ignore the unauthenticated community server at `/api/mcp/streamable`.

### Deploy

Railway, one project with three services: `Postgres`; `cms` (root directory `/apps/cms`, config `apps/cms/railway.json`, volume at `/app/public/uploads`); `web` (built from the repo root, config `apps/web/railway.json`). `web`'s build needs `cms` up. See `docs/05-deploy-railway.md`.

## Conventions

- Commit messages: `feat(#<issue>/<initials>): message`, e.g. `feat(#21/dp): write project docs in reading order`.
- Issues are tracked on the GitHub org project "Spyderbilt Web" (#47).
- `docs/` is plain language. A new doc takes the next number and gets a row in `docs/01-start-here.md`.
- `apps/web/docs/sanity-*.md` are an earlier Sanity proposal that the Strapi schema was converted from. Strapi is what's used.
