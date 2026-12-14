# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A pnpm + Turborepo monorepo for the Spyderbilt brand site. The site presents the range; it doesn't sell it (no prices or cart, "Find it at Planet Surf" links out).

- `apps/cms`: Strapi 5 with PostgreSQL, photos in MinIO. Strapi runs on the host; Postgres (localhost:5433) and MinIO (localhost:9010) run in Docker.
- `apps/web`: Next.js 16 (App Router, React 19, Tailwind 4). Runs on the host and reads Strapi's REST API.

`docs/` is the team documentation, numbered in reading order (01–09). It is kept in sync with the code: read the relevant doc before changing setup, env, deploy, schema or sign-in, and update it when you change what it describes.

## Commands

Run from the repo root.

| Command | What it does |
|---|---|
| `pnpm dev` | Syncs env, then `turbo run dev dev:cms`: Postgres + MinIO in Docker, Strapi (`strapi develop`, root task `//#dev:cms`) and `next dev`. Web on :3000, admin on :1337/admin, photos on :9010, MinIO console on :9011 |
| `pnpm dev:cms`, `pnpm dev:web` | One side only (`dev:cms` includes the containers) |
| `pnpm stop` | Stops the containers; data stays |
| `pnpm seed` | Fills Strapi with the site's content |
| `pnpm cms <args>` | Runs Strapi's pinned pnpm 12 in `apps/cms` (`scripts/cms.mjs`, via npx): `pnpm cms add <pkg>`, `pnpm cms strapi <command>` |
| `pnpm lint` | ESLint on `apps/web` |
| `pnpm build` | `turbo run build`: builds `apps/web` (`@repo/spy-website`), which is also its type check. **Strapi must be running**: the build loads every page from it. Cached in `.turbo`; `pnpm build --force` rebuilds |
| `pnpm cms:types` | Regenerates `apps/web/lib/cms/schema.d.ts` from Strapi's OpenAPI spec |
| `pnpm cms exec tsc --noEmit` | Type-checks Strapi |
| `docker compose logs -f postgres` / `minio` | The containers' logs. Strapi's log is the `//:dev:cms` output of `pnpm dev` |

There is no test suite. Verify website changes with `pnpm lint` and `pnpm build`.

## Rules that break things when ignored

- **Use `pnpm cms` for anything pnpm in `apps/cms`, never plain `pnpm` or `corepack pnpm` there.** Strapi pins pnpm 12 (`packageManager`) with a minimum-release-age policy and its own lockfile, and `apps/cms` is excluded from the root workspace. The root's pnpm 9 can't switch to pnpm 12 (it crashes with `Cannot find module …/pnpm.cjs`), and corepack older than 0.36 can't start it either, so `scripts/cms.mjs` runs the pinned version through npx.
- **Website packages** install from the root: `pnpm --filter ./apps/web add <package>`.
- **Edit only the root `.env`.** It has `# [cms]` and `# [web]` sections; `pnpm env:sync` (`scripts/sync-env.mjs`) copies them to `apps/cms/.env` and `apps/web/.env.local`, which get overwritten. Only the `dev` scripts run the sync (Railway has no `.env`). Strapi reads env only at start: restart `pnpm dev`. Keep `HOST=127.0.0.1`: the dev-only MCP plugin has no auth.
- **A new build-time variable for the website goes in `turbo.json`** (`tasks.build.env`). Turbo hides unlisted variables from `next build`, so on Railway it would silently be missing.
- **Next.js 16.5 differs from training data.** Per `apps/web/AGENTS.md`, read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing Next code. `next dev` re-adds the block in `AGENTS.md`; commit it rather than removing it.

## Architecture

### How the website reads Strapi

- **Typed client.** `apps/web/lib/cms/client.ts` is an `openapi-fetch` client over `schema.d.ts`, with its own query serializer because Strapi needs deeply nested `populate` (dynamic zones use `on` fragments).
- **Type chain.** Strapi rewrites `apps/cms/src/extensions/documentation/documentation/1.0.0/full_documentation.json` on every start, so it often shows as modified in git. `pnpm cms:types` turns it into `apps/web/lib/cms/schema.d.ts` (generated, never edit). A field mismatch fails `pnpm build` instead of a page.
- **Loaders.** `lib/cms/catalog.ts` (`getCatalog()`) and `lib/cms/pages.ts` (`getHomePage()`) are server-only. They map Strapi's shapes onto the site's own types in `lib/catalog.ts`. Server components call `getCatalog()`; client components get the same object from `useCatalog()` in `components/site/CatalogProvider.tsx`.
- **Empty Strapi builds.** A fresh deploy has no content, and the site must still build. Single types go through `requestIfPublished` (404 → `undefined`; `getHomePage()` returns `null` and `app/page.tsx` shows a holding line), `[slug]` pages return `slugParams(...)` (Cache Components fails on an empty `generateStaticParams`, so it gives a placeholder slug that hits `notFound()`), and pages skip lookups that miss instead of casting them. Unreachable, 403 and half-filled entries still fail the build.
- **Caching.** `cacheComponents` is on. Loaders are `"use cache"` with `cacheTag("cms")` and `cmsCacheLife()`. Don't set `stale` or `expire` below 5 minutes: Next then treats the data as per-request and dev shows a "Blocking Route" error. There's no publish webhook yet, so production updates within about a minute.
- **Not wired yet.** The about and lookbook pages, SEO fields and most site settings still take their content from the components, even though Strapi holds it. `docs/07-website-and-strapi.md` lists exactly what is and isn't connected.
- `next.config.ts` allows remote images only from `CMS_MEDIA_URL`.

### Strapi (`apps/cms`)

- **The schema is code:** `src/api/<name>/content-types/<name>/schema.json` and `src/components/<category>/<name>.json`. 8 content types: Product, Collection, Shop category, Lookbook, Colour (no drafts), and the single types Site settings, Home page and About page. `docs/08-strapi-schema.md` is the field reference.
- **Changing the schema** has a checklist in `docs/08-strapi-schema.md`. Never rename or delete a field that has content: Strapi treats a rename as a new field and the data is lost. Afterwards run `pnpm cms:types`, and update the seeder and `docs/08`.
- **Seeder** (`scripts/seed/index.mts`) boots Strapi programmatically and reads `apps/web/lib/data.ts` and `apps/web/public/images` from next to `apps/cms`. That's why it only runs locally; Railway gets content via `strapi transfer` (`docs/05`). `pages.mts` holds page copy transcribed from the web components, shaped by `types.mts`. Re-runs are safe but overwrite seeded entries (matched by slug, colour name or photo filename).
- **Public read access** is granted by Strapi itself on every start: `bootstrap` in `src/index.ts` calls `src/utils/public-read.ts`, which gives the Public role `find`/`findOne` on the 8 types (adds missing ones, never removes). That's how the website reads without a token, also on a fresh Railway database. A new type the website reads goes in its `PUBLIC_READ` list.
- **Custom admin sign-in.** A Supabase-backed member sign-in (`src/api/supabase-login/`, `src/utils/supabase-login-page.ts`) sits beside Strapi's own login. `src/admin/login-choice.ts` sends signed-out users to it. The User access page (`src/admin/pages/UserAccessPage.tsx` with the API in `src/user-access/`, registered in `src/index.ts`) grants employees from an external directory a Strapi admin role. Details in `docs/09`.
- **Plugins** (`config/plugins.ts`): documentation (Swagger at `/documentation`), upload (MinIO via the S3 provider when `MINIO_*` is set, as in `.env.example`; otherwise `public/uploads`. Strapi uploads to `MINIO_ENDPOINT`, photo links are endpoint + bucket, so browsers must be able to open the endpoint, and `config/middlewares.ts` allows its origin in the admin's CSP), and a community MCP plugin that only runs in development and has no auth.
- **Content via MCP.** Strapi's own MCP server at `http://localhost:1337/mcp` takes an admin token (not an API token); see `docs/06`. It edits content, not the schema. Ignore the unauthenticated community server at `/api/mcp/streamable`.

### Deploy

Railway, one project with three services: `Postgres`; `cms` (root directory `/apps/cms`, config `apps/cms/railway.json`, volume at `/app/public/uploads`); `web` (built from the repo root, config `apps/web/railway.json`). Optionally the MinIO template (`Bucket`, `Console`) holds the photos instead of the volume. `web`'s build needs `cms` up. See `docs/05-deploy-railway.md`.

## Conventions

- Commit messages: `feat(#<issue>/<initials>): message`, e.g. `feat(#21/dp): write project docs in reading order`.
- Issues are tracked on the GitHub org project "Spyderbilt Web" (#47).
- `docs/` is plain language. A new doc takes the next number and gets a row in `docs/01-start-here.md`.
- `apps/web/docs/sanity-*.md` are an earlier Sanity proposal that the Strapi schema was converted from. Strapi is what's used.
