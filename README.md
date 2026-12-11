# Spyderbilt Web

The Spyderbilt brand website and the CMS behind it.

The site presents the Spyderbilt range. It doesn't sell it: "Find it at Planet Surf" links out to planetsurfonline.com.

| App | Folder | What it is | Local address |
|---|---|---|---|
| Website | [`apps/web`](apps/web) | Next.js 16, React 19, Tailwind 4 | http://localhost:3000 |
| CMS | [`apps/cms`](apps/cms) | Strapi 5 with PostgreSQL. Editors manage the content here | http://localhost:1337/admin |

```mermaid
flowchart LR
  visitor["Visitor"] --> site["Website<br/>apps/web"]
  editor["Editor"] -->|admin panel| strapi["Strapi<br/>apps/cms"]
  site -->|reads content| strapi
  strapi --> db[("PostgreSQL")]
  strapi --> media[/"photos"/]
```

## Quick start

**You need:** Docker Desktop, Node 22 and pnpm 9. Run `corepack enable` once and you get the right pnpm.

```sh
cp .env.example .env   # then fill in the 6 secrets, see docs/03
pnpm install
pnpm dev
```

The first start takes a few minutes. When the `//:dev:cms` log says **"Strapi started successfully"**:

1. Open http://localhost:1337/admin and create the first admin. It becomes the Super Admin.
2. Fill Strapi with the website's content: `pnpm seed`
3. Open the website at http://localhost:3000

The full walkthrough, with fixes for common problems, is in [2. Run it on your computer](docs/02-run-locally.md).

## Everyday commands

Run them in the repo root.

| To | Run |
|---|---|
| Start Strapi and the website | `pnpm dev` |
| Stop Strapi (keeps the content) | `pnpm stop` |
| Fill Strapi with the website's content | `pnpm seed` |
| Lint the website | `pnpm lint` |
| Build the website (Strapi must be running) | `pnpm build` |
| Update the website's API types after a schema change | `pnpm cms:types` |

[All commands](docs/02-run-locally.md#commands)

## Documentation

Everything is in [`docs/`](docs), in reading order. 1 to 5 are the setup, in order. 6 to 9 are for when you need them.

| # | Doc | Read it when |
|---|---|---|
| 1 | [Start here](docs/01-start-here.md) | You're new to the project |
| 2 | [Run it on your computer](docs/02-run-locally.md) | Your first day |
| 3 | [Environment variables](docs/03-env-variables.md) | You fill in `.env`, or set up Railway |
| 4 | [Fill Strapi with content](docs/04-seed-content.md) | Strapi is new and empty |
| 5 | [Deploy to Railway](docs/05-deploy-railway.md) | You put it online |
| 6 | [Add and edit content](docs/06-add-content.md) | You add content, by hand or with Claude Code |
| 7 | [How the website reads Strapi](docs/07-website-and-strapi.md) | You work on the website's code |
| 8 | [Strapi schema](docs/08-strapi-schema.md) | You need every content type and field |
| 9 | [Member and admin sign-in](docs/09-supabase-admin-login.md) | You set up how employees sign in |

## Three rules

- **Edit only the root `.env`.** `apps/cms/.env` and `apps/web/.env.local` are copies and get overwritten. [More](docs/03-env-variables.md)
- **Use `pnpm cms` for Strapi**, such as `pnpm cms add <package>`, never plain `pnpm` inside `apps/cms`. Strapi needs its own pnpm 12. [Why](docs/02-run-locally.md#rules)
- **Don't rename or delete a Strapi field that has content.** Strapi treats a rename as a new field, and the old content is lost. [Changing the schema](docs/08-strapi-schema.md#changing-the-schema)

## Repo layout

```text
.
├── apps/cms/             Strapi
├── apps/web/             The website (Next.js)
├── docs/                 The docs, in reading order
├── scripts/sync-env.mjs  Copies the root .env into each app
├── scripts/cms.mjs       Runs Strapi's pinned pnpm (`pnpm cms`)
├── .env.example          Template for .env
├── docker-compose.yml    PostgreSQL and MinIO, for local use only
├── turbo.json            Turborepo tasks: build, dev, lint, cms:types
└── CLAUDE.md             Notes for Claude Code
```

## Deploy

The website and Strapi run on [Railway](https://railway.com), with a PostgreSQL database and a volume for photos. Every push to GitHub redeploys them. Setup: [5. Deploy to Railway](docs/05-deploy-railway.md).

## Contributing

- **Issues:** the [Spyderbilt Web project board](https://github.com/orgs/planetsurfonline/projects/47)
- **Commits:** `feat(#<issue>/<your initials>): message`, for example `feat(#21/dp): write project docs in reading order`
- **Pull requests:** to `main`
