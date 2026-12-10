# 1. Start here

This repo has two apps:

| App | Folder | What it is | Local address |
|---|---|---|---|
| CMS | `apps/cms` | Strapi 5 with PostgreSQL. Editors manage the content here | http://localhost:1337/admin |
| Website | `apps/web` | Next.js. Shows the content from Strapi | http://localhost:3000 |

```mermaid
flowchart LR
  editor["Editor"] -->|admin panel| strapi["Strapi<br/>apps/cms"]
  claude["Claude Code"] -->|MCP| strapi
  site["Website<br/>apps/web"] -->|reads content| strapi
  strapi --> db[("PostgreSQL")]
  strapi --> media[/"photos<br/>apps/cms/public/uploads"/]
```

## Read in this order

| # | Doc | Read it when |
|---|---|---|
| 1 | Start here | Now |
| 2 | [Run it on your computer](02-run-locally.md) | Your first day |
| 3 | [Environment variables](03-env-variables.md) | You fill in `.env`, or set up Railway |
| 4 | [Fill Strapi with content](04-seed-content.md) | Strapi is new and empty |
| 5 | [Deploy to Railway](05-deploy-railway.md) | You put it online |
| 6 | [Add and edit content](06-add-content.md) | You add content, by hand or with Claude Code |
| 7 | [How the website reads Strapi](07-website-and-strapi.md) | You work on the website's code |
| 8 | [Strapi schema](08-strapi-schema.md) | You need every content type and field (reference) |
| 9 | [Member and admin sign-in](09-supabase-admin-login.md) | You set up how employees sign in (with their company account) |

1 to 5 are the setup, in order. 6 to 9 are for when you need them.

The diagrams use Mermaid. GitHub shows them. In VS Code, install the "Markdown Preview Mermaid Support" extension.
