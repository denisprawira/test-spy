# 4. Fill Strapi with content

`pnpm seed` copies the content the website shows today into Strapi, so the admin panel and the API have real data. Run it once after the first start, while Strapi is running:

```sh
pnpm dev      # if Strapi isn't running yet
pnpm seed
```

It takes about 15 seconds and ends with a summary: 9 photos, 9 colours, 7 collections, 4 shop categories, 20 products, 1 lookbook, the site settings, the home page and the about page.

## What it does

- **Reads the website's content:** `apps/web/lib/data.ts` and the photos in `apps/web/public/images`. The lookbook, home page, about page and site settings come from `apps/cms/scripts/seed/pages.mts`, copied from the website's components.
- **Publishes everything** it creates.
- **Doesn't set read access.** Strapi does that itself every time it starts: it lets the Public role read (`find`, `findOne`) the 8 content types the website uses, so the API doesn't answer `403 Forbidden`. Writing stays closed. The code is in `apps/cms/src/utils/public-read.ts`.

The website no longer reads `data.ts` itself. A change there reaches the site only after the next `pnpm seed`.

## Running it again

It's safe, but it **resets** what it seeded:

- **Your edits to seeded entries are overwritten**, including fields the seeder leaves empty. Entries are matched by slug, colours by name.
- **Nothing is deleted.** Entries you made yourself stay.
- **Photos aren't uploaded twice.** They're matched by file name.
- **If it stops with an error, nothing is undone.** Fix the cause and run it again. The error names the field that failed.

## Left empty

The website has no value for these, so they stay empty: the product fields `description`, `care`, `stockistUrl` and `styledWith`, the site settings' `socials`, and the home page's `seo`.

## Changing the seeder

| File | What it holds |
|---|---|
| `apps/cms/scripts/seed/index.mts` | Reads `data.ts`, uploads the photos and writes every entry, in the [content order](06-add-content.md#the-order) |
| `apps/cms/scripts/seed/pages.mts` | The lookbook, home page, about page and site settings content |
| `apps/cms/scripts/seed/types.mts` | The shapes `pages.mts` must match |

Check the types after a change:

```sh
pnpm cms exec tsc -p scripts
```

When the schema in `apps/cms/src` changes, update the seeder too: Strapi rejects unknown fields and missing required ones.
