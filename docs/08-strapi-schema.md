# 8. Strapi schema

Reference: every content type, field and link. The JSON files in `apps/cms/src` are the truth. When you change them, update this page too. Checked against Strapi 5.65.0 on 2026-12-09.

## Files

| Path | Contents |
|---|---|
| `apps/cms/src/api/<name>/content-types/<name>/schema.json` | One content type |
| `apps/cms/src/api/<name>/routes`, `controllers`, `services` | Its standard REST API, one line each |
| `apps/cms/src/components/<category>/<name>.json` | One component (a reusable group of fields) |
| `apps/cms/types/generated/` | Types Strapi writes when it starts. Don't edit |

## Content types

| Content type | UID | Kind | Drafts |
|---|---|---|---|
| Product | `api::product.product` | Collection | Yes |
| Collection | `api::collection.collection` | Collection | Yes |
| Shop category | `api::shop-category.shop-category` | Collection | Yes |
| Lookbook | `api::lookbook.lookbook` | Collection | Yes |
| Colour | `api::colour.colour` | Collection | No: saving makes it live |
| Site settings | `api::site-setting.site-setting` | Single | Yes |
| Home page | `api::home-page.home-page` | Single | Yes |
| About page | `api::about-page.about-page` | Single | Yes |

A collection type has many entries. A single type has exactly one, like the home page.

## How content links

```mermaid
erDiagram
  PRODUCT }o--|{ COLOUR : "colourways (required)"
  PRODUCT }o--|{ COLLECTION : "collections (required, first is main)"
  PRODUCT }o--o{ PRODUCT : "styledWith.items"
  LOOKBOOK ||--|{ SPREAD : "spreads"
  SPREAD ||--|{ LOOK : "looks"
  LOOK }o--o{ PRODUCT : "products"
  LOOK }o--o{ COLLECTION : "collections"
  SITE_SETTINGS |o--o| LOOKBOOK : "currentLookbook"
  HOME_PAGE |o--|{ SHOP_CATEGORY : "shopBy (required)"
  HOME_PAGE |o--o{ PRODUCT : "newArrivals, menPicks, edits, tiles"
  HOME_PAGE |o--o| COLLECTION : "featuredEdit.collection"
  HOME_PAGE |o--o| LOOKBOOK : "campaign.lookbook"
  ABOUT_PAGE |o--o{ COLLECTION : "whatWeMake rows"
  ABOUT_PAGE |o--o{ SHOP_CATEGORY : "whatWeMake rows"
```

"Spread" and "Look" are components, shown because the lookbook links through them. Colours and collections also have a `products` field: the other side of the product's link.

## How a lookbook is built

```mermaid
flowchart LR
  lookbook["Lookbook"] -->|spreads, min 1| dz{{"each spread is one of"}}
  dz --> pair["Look pair<br/>line + exactly 2 looks"]
  dz --> chapter["Chapter<br/>title + photo"]
  dz --> set["Look set<br/>2 or 3 looks"]
  dz --> statement["Statement<br/>text + 1 look"]
  pair --> look
  set --> look
  statement --> look
  look["Look<br/>photo + products + collections"] --> photo["Photo<br/>image + alt + focus"]
  chapter --> photo
```

A look opens its first product, or its first collection if it has no products. Its caption lists every linked name.

## Fields

"Required" fields, required links and list sizes are checked when you **publish**. Drafts can be saved incomplete.

### Product

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | Text | required | |
| `slug` | UID from `name` | required, unique | |
| `audience` | Enumeration: `men`, `women`, `kids`, `youth`, `accessories` | required | |
| `category` | Text | required, max 24 | Short kind for cards: "T-shirt" |
| `type` | Text | required | Spec line: "Oversize tee, dropped shoulder" |
| `fabric` | Text | required | |
| `colourways` | → Colour, many | required | |
| `collections` | → Collection, many | required | The first is the main collection |
| `mainImage` | Photo | required | |
| `detailImages` | Photo list | max 3 | Close-ups for the item gallery |
| `description` | Long text | max 240 | If empty, the website writes one |
| `care` | Long text | | If empty, site settings → item defaults → care |
| `stockistUrl` | Text, http(s) URL | | If empty, site settings → stockist URL |
| `styledWith` | `image` (Photo), `items` (→ Product, many) | | Up to 3 items. If empty, the website picks items by audience |
| `seo` | SEO | | |

The card line comes from `audience` and `category`. It has no field of its own.

### Collection

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | Text | required | |
| `slug` | UID from `name` | required, unique | |
| `tagline` | Text | required, max 60 | |
| `story` | Long text | required | |
| `facts` | Fact list | max 5 | |
| `heroImage` | Photo | required | |
| `lookCaption` | Text | | Caption under the lead photo |
| `position` | Integer | min 0, default 0 | Sort order, lowest first. "Next collection" follows this order |
| `seo` | SEO | | |

### Shop category

| Field | Type | Rules | Notes |
|---|---|---|---|
| `name` | Text | required | |
| `slug` | UID from `name` | required, unique | Matches `/shop/[slug]` |
| `tagline` | Text | required | |
| `image` | Photo | required | |
| `audiences` | Audience list | required, min 1 | Whose products the page shows. Kids lists `kids` and `youth` |
| `position` | Integer | min 0, default 0 | Sort order, lowest first |
| `seo` | SEO | | |

### Lookbook

| Field | Type | Rules |
|---|---|---|
| `title` | Text | required |
| `slug` | UID from `title` | required, unique |
| `lead` | Long text | |
| `coverImage` | Photo | required |
| `spreads` | Dynamic zone: Look pair, Chapter, Look set, Statement | required, min 1 |
| `seo` | SEO | |

Site settings → `currentLookbook` chooses the lookbook shown at `/lookbook`.

### Colour

| Field | Type | Rules |
|---|---|---|
| `name` | Text | required, unique (case-sensitive) |
| `hex` | Text | required, lowercase like `#1a2b3c` |

### Site settings

| Field | Type | Rules | Notes |
|---|---|---|---|
| `stockistUrl` | Text, http(s) URL | required | The general stockist page |
| `stockistNote` | Long text | | |
| `contactEmail` | Email | | |
| `socials` | List of `platform`, `url` | both required | |
| `newsletter` | `heading`, `line` | | |
| `itemDefaults` | `care`, `delivery`, `returns` (long text) | | Shown on every item page |
| `currentLookbook` | → Lookbook | | |
| `defaultSeo` | `titleTemplate`, `description`, `image` (Photo) | `titleTemplate` must contain `%s` | `%s` becomes the page title |

### Home page

| Field | Type | Rules |
|---|---|---|
| `hero` | `headline`, `lead`, `image` (Photo) | |
| `ticker` | Links to a product, collection, shop category or lookbook. Each has a `label` and one target | max 8 |
| `shopBy` | → Shop category, many | required. Pick exactly 3 |
| `newArrivals` | → Product, many | Up to 6 |
| `featuredEdit` | `title`, `collection` (→ Collection), `items` (→ Product, many), `images` (Photo list) | `images` max 2. Exactly 2 items |
| `menPicks` | → Product, many | Up to 5 men's products |
| `womenEdit` | `image` (Photo), `items` (→ Product, many) | Exactly 2 women's products |
| `accessories` | Tiles: `title`, `product` (→ Product), `image` (Photo) | required, exactly 2 |
| `campaign` | `lookbook` (→ Lookbook), `line` | Title and photo come from the lookbook |
| `seo` | SEO | |

The collections band has no field: it lists every collection by `position`.

### About page

| Field | Type | Rules |
|---|---|---|
| `hero` | `title`, `image` (Photo) | |
| `intro` | `statement`, `lead` (long text) | |
| `philosophy` | `heading`, `body`, `detailImage` (Photo), `detailCaption`, `images` (Photo list) | `images` max 2 |
| `whatWeMake` | Rows: `title`, `line`, `collection` (→ Collection), `shopCategory` (→ Shop category), `linkLabel` | Link a collection **or** a shop category |
| `closingImage` | Photo | |
| `seo` | SEO | |

The limits Strapi can't check, such as "exactly 3", are listed in [6. Add and edit content](06-add-content.md#rules-to-remember).

## Components

| Component | Fields | Used by |
|---|---|---|
| `shared.photo` | `image` (required), `alt` (required), `focus` (`center`, `top`, `bottom`, `left`, `right`; default `center`) | Every image |
| `shared.seo` | `title`, `description`, `image` (Photo) | Product, Collection, Shop category, Lookbook, Home page, About page |
| `shared.fact` | `label`, `value` (both required) | Collection |
| `shared.look` | `image` (Photo, required), `products`, `collections` | Lookbook spreads |
| `sections.look-pair`, `.chapter`, `.look-set`, `.statement` | See [How a lookbook is built](#how-a-lookbook-is-built) | Lookbook `spreads` |
| `links.product-link`, `.collection-link`, `.shop-category-link`, `.lookbook-link` | `label` and one target (both required) | Home page `ticker` |
| `product.styled-with` | `image`, `items` | Product |
| `shop.audience` | `audience` (required) | Shop category |
| `site.social`, `.newsletter`, `.item-defaults`, `.default-seo` | See [Site settings](#site-settings) | Site settings |
| `home.hero`, `.featured-edit`, `.women-edit`, `.accessory-tile`, `.campaign` | See [Home page](#home-page) | Home page |
| `about.hero`, `.intro`, `.philosophy`, `.what-we-make-row` | See [About page](#about-page) | About page |

A photo's `focus` works like the CSS `object-position`.

## REST API

| Content | Endpoint |
|---|---|
| Products, collections, shop categories, lookbooks, colours | `/api/products`, `/api/collections`, `/api/shop-categories`, `/api/lookbooks`, `/api/colours` |
| Site settings, home page, about page | `/api/site-setting`, `/api/home-page`, `/api/about-page` |

- **Every endpoint and field:** http://localhost:1337/documentation (Swagger). To try requests, click **Authorize** and paste an API token.
- **Anyone can read these 8 types**, because Strapi gives the Public role read access every time it starts (`src/utils/public-read.ts`, called from `src/index.ts`). Writing needs an API token. A new content type the website reads goes in that file's list.
- **Links and photos aren't included unless you ask** with `populate`, for example `/api/products?populate[mainImage][populate]=image&populate[colourways]=true`.
- **Unknown query parameters are rejected** (`strictParams` is on).

## Changing the schema

1. Edit the JSON in `apps/cms/src`, or use the **Content-Type Builder** in the admin panel, which writes the same files. The builder only works locally.
2. Strapi restarts and updates the database. Check the `//:dev:cms` log of `pnpm dev` for errors.
3. **Don't rename or delete a field that has content.** Strapi treats a rename as a new field, and the old content is lost.
4. Check the types: `pnpm cms exec tsc --noEmit`
5. Update the website's types: `pnpm cms:types` ([7. How the website reads Strapi](07-website-and-strapi.md#when-the-schema-changes)).
6. Update the seeder ([4. Fill Strapi with content](04-seed-content.md#changing-the-seeder)) and this page.
7. For a new content type: tick it on the admin tokens that need it ([6. Add and edit content](06-add-content.md#with-claude-code)).

## Differences from the Sanity design

The schema was converted from the Sanity design in `apps/web/docs/sanity-schema.md`. Strapi can't do everything Sanity does:

| Sanity | Strapi | Why |
|---|---|---|
| Image with hotspot | Photo with a `focus` position | Strapi has no hotspot |
| Drag to order | A `position` number | Strapi can't order entries by dragging |
| One `link` to any of four types | Four link components in the ticker | A Strapi field can't point at several types |
| A look links products and collections mixed | Separate `products` and `collections` | Same reason |
| `audiences` as a list of strings | A list of Audience components | Strapi has no multi-select field |
| SEO length warnings | No limit | Strapi has hard limits only, no warnings |
| Drafts for everything | Drafts for everything except Colour | Colours are reference data |

Localisation is off. Bahasa Indonesia is still an open decision.
