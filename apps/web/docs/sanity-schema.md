# Sanity schema reference

What is in `schemaTypes/`, how to query it and how to change it. The code is the source of truth: when you change the schema, update this file in the same change. For why the model looks this way, read [sanity-content-model.md](sanity-content-model.md).

**Updated:** 2026-12-08, against `sanity` 6.27.0. Project `nfbjomaf`, dataset `production`.
**State:** the schema validates and the Studio builds. The schema is not deployed, the dataset has no content, and no front end reads from it yet.

## Files

| Path | Contents |
|---|---|
| `schemaTypes/index.ts` | `schemaTypes` (every type) and `SINGLETONS` |
| `schemaTypes/constants.ts` | `API_VERSION` (`2025-02-19`) and `AUDIENCES` |
| `schemaTypes/documents/` | `product`, `collection`, `shopCategory`, `lookbook`, `colour` |
| `schemaTypes/singletons/` | `siteSettings`, `homePage`, `aboutPage` |
| `schemaTypes/objects/` | `photo`, `seo`, `fact`, `link`, `look` |
| `schemaTypes/sections/` | `lookPair`, `chapter`, `lookSet`, `statement` (lookbook spreads) |
| `structure.ts` | Studio sidebar |
| `sanity.config.ts` | Registers the schema, the sidebar and the singletons |
| `schemaTypes/post.ts` | Unused starter type, not registered |

`colour.tsx` is the only `.tsx` file: its list preview draws a colour swatch with JSX.

## Changing the schema

1. Use `defineType`, `defineField` and `defineArrayMember`. Import icons from their subpath, such as `@sanity/icons/Tag`. The root import `@sanity/icons` type-checks but fails at bundle time.
2. Every image is a `photo`, never a bare `image`.
3. To add a type, create its file and add it to `schemaTypes` in `index.ts`. For a document type, also add it to `structure.ts`: the sidebar lists types by name, so a new document type is invisible in Studio until you do.
4. To add a singleton, also add its name to `SINGLETONS`. Its document ID is its type name.
5. Do not rename or delete a field that holds content. Mark it `deprecated` and `readOnly`, migrate the content, then remove it.
6. Keep motion and layout settings out of the schema. See principle 1 in the content model.
7. Before you finish, run:

   ```sh
   npx sanity schema validate
   npx tsc --noEmit
   npx eslint schemaTypes structure.ts sanity.config.ts
   npx prettier --check schemaTypes structure.ts sanity.config.ts
   ```

   Prettier is set to no semicolons, single quotes, no spaces inside braces and a width of 100.

## Types

"Exactly 2" means the field is required and must have exactly that many items. "→" means a reference.

### Shared objects

| Type | Field | Type | Rules |
|---|---|---|---|
| `photo` | | image with hotspot | |
| | `alt` | string | required once a photo is set |
| `seo` | `title` | string | warning over 60 |
| | `description` | text | warning over 160 |
| | `image` | photo | |
| `fact` | `label` | string | required |
| | `value` | string | required |
| `link` | `label` | string | required |
| | `target` | → collection, shopCategory, lookbook or product | required |
| `look` | `image` | photo | required |
| | `links` | array of → product or collection | required, min 1, unique |

A `look` photo opens its first link; its caption lists every linked name.

### `product`

Studio tabs: Main, Photos, Item page, SEO.

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | string | required | |
| `slug` | slug from `name` | required | |
| `audience` | string: `men`, `women`, `kids`, `youth` or `accessories` | required | |
| `category` | string | required, max 24 | Short kind for cards: "T-shirt" |
| `type` | string | required | Spec line: "Oversize tee, dropped shoulder" |
| `fabric` | string | required | |
| `colourways` | array of → colour | required, min 1, unique | |
| `collections` | array of → collection | required, min 1, unique | The first is the main collection |
| `mainImage` | photo | required | |
| `detailImages` | array of photo | max 3 | Close-ups for the item gallery |
| `description` | text | max 240 | If empty, the front end generates one |
| `care` | text | | If empty, use `siteSettings.itemDefaults.care` |
| `stockistUrl` | url | | If empty, use `siteSettings.stockistUrl` |
| `styledWith` | object: `image` (photo), `items` (array of → product, max 3, unique) | | If empty, the front end picks items by audience. The picker hides the product itself |
| `seo` | seo | | |

There is no card-line field: build it from `audience` and `category`.

### `collection`

Editors order collections by dragging. The order is stored in a hidden string field, `orderRank`.

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | string | required | |
| `slug` | slug from `name` | required | |
| `tagline` | string | required, max 60 | |
| `story` | text | required | |
| `facts` | array of fact | max 5 | |
| `heroImage` | photo | required | |
| `lookCaption` | string | | Caption under the lead photo |
| `seo` | seo | | |

### `shopCategory`

Ordered by dragging, like `collection` (`orderRank`).

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | string | required | |
| `slug` | slug from `name` | required | Matches `/shop/[slug]` |
| `tagline` | string | required | |
| `image` | photo | required | |
| `audiences` | array of string from the audience list | required, min 1, unique | Products shown on the page. Kids lists `kids` and `youth` |
| `seo` | seo | | |

### `lookbook`

| Field | Type | Rules |
|---|---|---|
| `title` | string | required |
| `slug` | slug from `title` | required |
| `lead` | text | |
| `coverImage` | photo | required |
| `spreads` | array of `lookPair`, `chapter`, `lookSet` or `statement` | required, min 1 |
| `seo` | seo | |

`siteSettings.currentLookbook` chooses the lookbook shown at `/lookbook`.

### Lookbook sections

The items in `lookbook.spreads`. Render each by `_type`.

| Section | Field | Type | Rules |
|---|---|---|---|
| `lookPair` | `line` | string | |
| | `looks` | array of look | exactly 2 |
| `chapter` | `title` | string | required |
| | `image` | photo | required |
| `lookSet` | `looks` | array of look | required, 2–3 |
| `statement` | `text` | string | required |
| | `look` | look | required |

"The pieces" grid has no field. Query it from the spreads (see [Queries](#queries)).

### `colour`

| Field | Type | Rules |
|---|---|---|
| `name` | string | required, unique among colours ignoring case |
| `hex` | string | required, matches `^#[0-9a-f]{6}$` |

### Singletons

Each singleton's document ID is its type name.

#### `siteSettings`

| Field | Type | Rules | Notes |
|---|---|---|---|
| `stockistUrl` | url | required | The general Planet Surf page |
| `stockistNote` | text | | |
| `contactEmail` | string | email | |
| `socials` | array of `social`: `platform` (string), `url` (url) | both required | |
| `newsletter` | object: `heading`, `line` (strings) | | |
| `itemDefaults` | object: `care`, `delivery`, `returns` (text) | | Shown on every item page |
| `currentLookbook` | → lookbook | | |
| `defaultSeo` | object: `titleTemplate` (string), `description` (text), `image` (photo) | `titleTemplate` must contain `%s` | `%s` is replaced by the page title |

#### `homePage`

Each field is its own Studio tab.

| Field | Type | Rules |
|---|---|---|
| `hero` | object: `headline` (string), `lead` (text), `image` (photo) | |
| `ticker` | array of link | max 8 |
| `shopBy` | array of → shopCategory | exactly 3, unique |
| `newArrivals` | array of → product | max 6, unique |
| `featuredEdit` | object: `title` (string), `collection` (→ collection), `items` (array of → product), `images` (array of photo) | `items` exactly 2 and unique; `images` max 2 |
| `menPicks` | array of → product | max 5, unique |
| `womenEdit` | object: `image` (photo), `items` (array of → product) | `items` exactly 2, unique |
| `accessories` | array of `tile`: `title` (string), `product` (→ product), `image` (photo) | exactly 2 |
| `campaign` | object: `lookbook` (→ lookbook), `line` (string) | |
| `seo` | seo | |

- In Studio, `menPicks`, `womenEdit.items` and `accessories[].product` only offer products with the matching audience. That filter applies only when picking; a reference stays if the product's audience changes later.
- The campaign's title and photo come from the linked lookbook.
- The collections band has no field: it lists every collection in `orderRank` order.

#### `aboutPage`

| Field | Type | Rules |
|---|---|---|
| `hero` | object: `title` (string), `image` (photo) | |
| `intro` | object: `statement`, `lead` (text) | |
| `philosophy` | object: `heading` (string), `body` (text), `detailImage` (photo), `detailCaption` (string), `images` (array of photo) | `images` max 2 |
| `whatWeMake` | array of `row`: `title`, `line` (strings), `link` (→ collection or shopCategory), `linkLabel` (string) | |
| `closingImage` | photo | |
| `seo` | seo | |

The photos fanned out in each "What we make" row come from the linked collection and its products.

## Studio sidebar

From `structure.ts`, top to bottom:

1. Site settings, Home page, About page
2. Lookbooks
3. Products (all, by audience, by collection), Collections (drag to order), Shop categories (drag to order), Colours

## Queries

- **Singletons:** fetch by ID: `*[_id == "homePage"][0]`.
- **Slugs:** match on `slug.current`.
- **Main collection of a product:** `collections[0]->`.
- **Collections in order:** `*[_type == "collection"] | order(orderRank)`. "Next collection" is the next one in that order.
- **Products for a shop category:** `*[_type == "product" && audience in $audiences]`, passing the category's `audiences`.
- **Lookbook pieces:** every product linked from any look in the spreads. Collections are dropped by the `_type` filter. This query was tested; results come back in document order, not spread order.

  ```groq
  *[_type == "lookbook" && _id == $id][0]{
    ...,
    "pieces": *[_type == "product" && _id in array::compact(
      ^.spreads[].looks[].links[]._ref + ^.spreads[].look.links[]._ref
    )]
  }
  ```

- **Arrays:** always project `_key` and use it as the React key. Visual Editing needs it.

### Images

- Request only a width from the image CDN. Pass `hotspot.x` and `hotspot.y` as `object-position`.
- Ignore `crop`. Studio lets editors set one, but the site positions photos with the hotspot instead of cropping them on the server.
- For placeholders, query `asset->metadata{lqip, dimensions, palette}`.

### Visual Editing

In preview, text fields carry invisible markers (stega). Run `stegaClean()` on text before it reaches `SplitText`, `ScrubText` or an `aria-label`, and on any value code compares, such as `audience === 'men'`.

## Where the schema differs from the proposal

- **More required fields:**
  - Every "exactly N" list is required.
  - `chapter.title` and `chapter.image` are required, as are `statement.text`, `statement.look`, `lookSet.looks` and each social's `platform` and `url`.
- **SEO lengths:** the limits on `seo.title` and `seo.description` are warnings, so they don't block publishing.
- **Filtered pickers:** the home page's audience-filtered pickers and the `styledWith` self-exclusion are additions.
- **Colour names** are unique ignoring case.
- **About caption:** the "detail image with caption" is two fields, `detailImage` and `detailCaption`, because a named image type can't take extra fields in one place.
- **Defaults:** `defaultSeo.titleTemplate` must contain `%s`.

## Not done yet

- **Deploy:** run `npx sanity schemas deploy`, so MCP tools and TypeGen can see the schema.
- **TypeGen and queries:** generate types with TypeGen and write the queries with `defineQuery`.
- **Content:** seed it from `lib/data.ts` in the front-end repo. See "Seeding" in the content model.
- **Open decisions:** Shopify sync and Bahasa Indonesia, from the content model.
