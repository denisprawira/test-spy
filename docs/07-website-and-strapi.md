# 7. How the website reads Strapi

The website (`apps/web`) loads its products, collections, shop categories, colours, stockist link and home page from Strapi's REST API. Its client is typed from Strapi's API spec, so a wrong field name fails the type check instead of the page.

The about and lookbook pages are **not connected yet**. See [Not connected yet](#not-connected-yet).

```mermaid
flowchart LR
  strapi["Strapi API"] --> client["lib/cms/client.ts<br/>typed client"]
  client --> loader["lib/cms/catalog.ts<br/>getCatalog()"]
  loader --> server["Server components"]
  loader --> provider["CatalogProvider"] --> browser["Client components<br/>useCatalog()"]
```

## Files

| File | What it does |
|---|---|
| `apps/web/lib/cms/client.ts` | The typed client, with Strapi's address and optional token |
| `apps/web/lib/cms/catalog.ts` | Loads the catalogue and converts it to the site's shapes. Server only |
| `apps/web/lib/cms/pages.ts` | Loads the home page (`getHomePage()`). Server only |
| `apps/web/lib/cms/schema.d.ts` | Generated types. Don't edit it: run `pnpm cms:types` |
| `apps/web/lib/catalog.ts` | The site's `Product`, `Collection` and `ShopCategory` types, and lookups |
| `apps/web/components/site/CatalogProvider.tsx` | Gives the catalogue to client components |
| `apps/web/lib/data.ts` | Now only the content for `pnpm seed`, plus photos for the pages not connected yet |

## Using it in a component

In a server component (no `"use client"`):

```tsx
import { getCatalog } from "@/lib/cms/catalog";

export async function Rail() {
  const { productsBySlugs } = await getCatalog();
  const items = productsBySlugs(["sergei-tencel-men-tee", "bruns-men-shirt"]);
  // …
}
```

In a client component:

```tsx
"use client";
import { useCatalog } from "@/components/site/CatalogProvider";

export function Picker() {
  const { collections, getProduct } = useCatalog();
  // …
}
```

Both give the same object: the data (`products`, `collections`, `shopCategories`, `colourHex`, `stockistUrl`) and the lookups (`getProduct`, `productsInCollection`, `searchProducts`, `styledWith`, …).

## What comes from where

| On the site | From Strapi |
|---|---|
| Product name, audience, type, fabric, description | The product's fields |
| Card line, such as "Men, T-shirt" | Audience plus `category` |
| Colourways and swatch colours | The product's `colourways`, and each colour's `hex` |
| Product photo | `mainImage`. Its `focus` sets which part stays in frame |
| Collection pages and tiles | The collection's `tagline`, `story`, `facts`, `heroImage`, `lookCaption`, sorted by `position` |
| Shop pages (Men, Women, Kids, Accessories) | The shop category's `tagline`, `image` and `audiences`, sorted by `position` |
| "Where to find it" links | Site settings → `stockistUrl` |
| Home page sections | The Home page. The featured edit's lead is its collection's tagline. The women's line is the Women shop category's tagline |

Products are listed in the order they were created in Strapi.

## When content changes

- **Only published content shows.** A saved draft doesn't.
- **Locally:** reload, then reload again. The first reload may still show the old version while it refreshes.
- **On Railway:** within about a minute.
- **`pnpm build` needs Strapi running.** It builds every page from Strapi.
- **An empty Strapi still builds.** With no content yet, such as a new deploy before it's copied over, the home page shows a holding line, the lists are empty and no item, collection or shop page is built. Site settings or a home page that don't exist yet (`404`) count as "not there yet". The build still stops when Strapi can't be reached, answers `403`, or has a half-filled entry, such as a product without a photo.

The cache is set by `cmsCacheLife()` in `lib/cms/catalog.ts`. Don't make its `stale` or `expire` shorter than 5 minutes: Next then treats the data as per-request, and the dev server shows a "Blocking Route" error.

## When the schema changes

1. Change the content type in Strapi. Strapi restarts and updates its API spec.
2. Run `pnpm cms:types` in the repo root.
3. Run `pnpm build`. TypeScript points at every place that no longer matches. To use a new field, add it to the site's type in `lib/catalog.ts` and map it in `lib/cms/catalog.ts`.

## Settings

`CMS_URL`, `CMS_MEDIA_URL` and `CMS_TOKEN`, in the `[web]` section of the root `.env`. See [3. Environment variables](03-env-variables.md#website-web).

## Differences from the old built-in data

- **Photo crops are now a focus:** top, center or bottom. Cards that passed their own crop (the Men rail, the lookbook) still use it.
- **"Show colours" is automatic.** A card lists its colours when a product has more than one. Four products now show them where the design didn't: Zordam, Haru, Luna and Trilogy.
- **One line per collection.** The index band and the tiles both use the collection's `tagline`.

## Not connected yet

- **About and lookbook pages:** their text and photos are still in the components. Strapi already has them (from `pnpm seed`), but editing them there changes nothing on the site yet. Their product links do come from Strapi.
- **Site settings other than `stockistUrl`:** the newsletter text, contact email and item defaults are still in the components.
- **SEO fields:** page titles and descriptions still come from the components.
- **Instant updates:** a Strapi webhook that calls `revalidateTag("cms")` on publish doesn't exist yet. Until then, changes take about a minute.

## Before going live

**Drafts can be read.** In Strapi 5, anyone who can read a content type can ask for its drafts with `?status=draft`. The site doesn't need drafts, so close this: set `CMS_TOKEN` and stop giving the Public role read access (Strapi adds it on every start: remove the `allowPublicRead` call in `apps/cms/src/index.ts`, then untick it under Roles → Public), or add a middleware that forces `status=published` on requests without a token.
