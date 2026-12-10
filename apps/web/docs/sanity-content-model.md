# Sanity content model for the Spyderbilt site

**Status:** proposal; nothing in the app uses Sanity yet.
**Date:** 2026-12-08. Package versions checked that day: `sanity` 6.27.0, `next-sanity` 13.5.2.

## Context

The site presents the Spyderbilt range; it does not sell it. There are no prices, bag or wishlist, and "Find it at Planet Surf" links out to planetsurfonline.com.

Content currently lives in two places:

- **`lib/data.ts`**: 20 items, 7 collections, 4 shop categories, 9 photos, colour swatches and the search logic.
- **Hard-coded in components**:
  - Home: hero copy, ticker links, the "Shop by" tiles, New arrivals, the Tencel edit, the Men rail, the Women section, the Accessories tiles and the campaign.
  - About: all of its copy.
  - Footer: its link lists and social links.
  - Item page: the delivery and returns text.

The goal is to make that content editable in Sanity without changing the design or the motion.

## Principles

1. **Model content and keep motion in code.** Crop percentages, parallax strength, delays, letter speeds and layout sizes were tuned frame by frame against the Figma file. Editors pick photos and set a focal point; components keep their choreography.
2. **Use fixed singleton documents for Home and About.** Every home section has its own animation, and a free page builder would let editors stack sections in orders the motion was not designed for. Only lookbooks get a reorderable list of sections, because the sequence changes every season.
3. **Position photos with the image hotspot instead of cropping them on the image server.** Photos sit in full-frame boxes that scale and drift as the page scrolls, and a server-side crop would fight that.

## Content model

| Kind | Type | Powers |
|---|---|---|
| Singleton | `siteSettings` | Stockist link, shared copy, socials, newsletter, default SEO, current lookbook |
| Singleton | `homePage` | Every home section |
| Singleton | `aboutPage` | The About page |
| Document | `product` | Item pages, cards, search |
| Document | `collection` | Collection pages, collections index, home band and tiles, "next collection" |
| Document | `shopCategory` | `/shop/men`, `/shop/women`, `/shop/kids`, `/shop/accessories`, home "Shop by" tiles |
| Document | `lookbook` | `/lookbook`, home campaign |
| Document | `colour` | Swatches and colour names |
| Object | `photo`, `seo`, `fact`, `link`, `look` | Reused inside the documents |
| Lookbook section | `lookPair`, `chapter`, `lookSet`, `statement` | Lookbook spreads, in any order |

## Shared types

### `photo`

Every image on the site uses this type.

```ts
export const photo = defineType({
  name: 'photo',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      validation: (r) => r.required(),
    }),
  ],
})
```

### Other objects

| Type | Field | Type | Rules |
|---|---|---|---|
| `seo` | `title` | string | max 60 |
| | `description` | text | max 160 |
| | `image` | photo | |
| `fact` | `label` | string | required |
| | `value` | string | required |
| `link` | `label` | string | required |
| | `target` | reference to collection, shopCategory, lookbook or product | required |
| `look` | `image` | photo | required |
| | `links` | array of references to product or collection | min 1. The photo opens the first link; the caption lists every name |

## Documents

### `product`

```ts
import { defineArrayMember, defineField, defineType } from 'sanity'
import { TagIcon } from '@sanity/icons/Tag'

const AUDIENCES = [
  { title: 'Men', value: 'men' },
  { title: 'Women', value: 'women' },
  { title: 'Kids', value: 'kids' },
  { title: 'Youth', value: 'youth' },
  { title: 'Accessories', value: 'accessories' },
]

export const product = defineType({
  name: 'product',
  type: 'document',
  icon: TagIcon,
  groups: [
    { name: 'main', title: 'Main', default: true },
    { name: 'photos', title: 'Photos' },
    { name: 'itemPage', title: 'Item page' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({ name: 'name', type: 'string', group: 'main', validation: (r) => r.required() }),
    defineField({
      name: 'slug', type: 'slug', group: 'main',
      options: { source: 'name' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'audience', type: 'string', group: 'main',
      options: { list: AUDIENCES, layout: 'radio', direction: 'horizontal' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category', type: 'string', group: 'main',
      description: 'Short kind for cards: "T-shirt", "dress", "backpack"',
      validation: (r) => r.required().max(24),
    }),
    defineField({
      name: 'type', type: 'string', group: 'main',
      description: 'Spec line: "Oversize tee, dropped shoulder"',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'fabric', type: 'string', group: 'main', validation: (r) => r.required() }),
    defineField({
      name: 'colourways', type: 'array', group: 'main',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'colour' }] })],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: 'collections', type: 'array', group: 'main',
      description: 'The first one is the main collection',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'collection' }] })],
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({ name: 'mainImage', type: 'photo', group: 'photos', validation: (r) => r.required() }),
    defineField({
      name: 'detailImages', type: 'array', group: 'photos',
      of: [defineArrayMember({ type: 'photo' })],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: 'description', type: 'text', rows: 3, group: 'itemPage',
      validation: (r) => r.max(240),
    }),
    defineField({ name: 'care', type: 'text', rows: 2, group: 'itemPage' }),
    defineField({ name: 'stockistUrl', title: 'Stockist URL', type: 'url', group: 'itemPage' }),
    defineField({
      name: 'styledWith', type: 'object', group: 'itemPage',
      fields: [
        defineField({ name: 'image', type: 'photo' }),
        defineField({
          name: 'items', type: 'array',
          of: [defineArrayMember({ type: 'reference', to: [{ type: 'product' }] })],
          validation: (r) => r.max(3).unique(),
        }),
      ],
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  preview: { select: { title: 'name', subtitle: 'type', media: 'mainImage' } },
})
```

**Changes from `Product` in `lib/data.ts`:**

- **Removed:**
  - `crop`: the image hotspot replaces it.
  - `showColours`: it is a layout choice, so each card decides.
  - `meta`: the card line is built from `audience` plus `category`. This also removes the separate `shortMeta` list in `components/home/NewArrivals.tsx`.
- **Generated in code when left empty:**
  - `description`, as `describeProduct()` does today.
  - `care`, from `siteSettings.itemDefaults`.
  - `styledWith`, from today's per-audience rules in `styledWith()`.
- **Added:**
  - `stockistUrl`: links the item to its own page at Planet Surf. Today every item links to the same general page; empty falls back to it.
  - `detailImages`: real close-ups for the item gallery. Today the gallery shows three crops of the main photo (`detailCrops`).

### `collection`

Ordered by dragging in Studio (`@sanity/orderable-document-list`). That order drives the collections index, the home band and "next collection".

| Field | Type | Rules |
|---|---|---|
| `name` | string | required |
| `slug` | slug | required |
| `tagline` | string | required, max 60. Replaces `line` and `tileLine`, which differ only for Shirts and koko |
| `story` | text | required |
| `facts` | array of `fact` | max 5 |
| `heroImage` | photo | required. Its hotspot replaces `photo`, `crop` and `heroPosition` |
| `lookCaption` | string | Caption under the lead photo |
| `seo` | seo | |

### `colour`

| Field | Type | Rules |
|---|---|---|
| `name` | string | required, unique |
| `hex` | string | required, must match `^#[0-9a-f]{6}$` |

### `shopCategory`

Ordered by dragging in Studio.

| Field | Type | Rules |
|---|---|---|
| `name` | string | required |
| `slug` | slug | required |
| `tagline` | string | required |
| `image` | photo | required |
| `audiences` | array of string from the audience list | min 1. Kids covers kids and youth |
| `seo` | seo | |

### `lookbook`

A regular document rather than a singleton, so past seasons can be kept later. `siteSettings.currentLookbook` chooses which one `/lookbook` shows.

| Field | Type | Rules |
|---|---|---|
| `title` | string | required, e.g. "Street season" |
| `slug` | slug | required |
| `lead` | text | |
| `coverImage` | photo | required |
| `spreads` | array of `lookPair`, `chapter`, `lookSet`, `statement` | min 1 |
| `seo` | seo | |

**Sections.** Each name says what the section contains, not how it is laid out.

| Section | Fields | Example in the current lookbook |
|---|---|---|
| `lookPair` | `line` (string), `looks` (exactly 2) | "Cut to move, made to be worn hard and often." |
| `chapter` | `title` (string), `image` (photo) | "Out together" |
| `lookSet` | `looks` (2–3) | Backpack, tote and kids |
| `statement` | `text` (string), `look` | "Loud on the street. Easy at home." |

"The pieces" grid has no field. A query builds it from every product linked in the spreads, so it cannot fall out of step with the looks.

## Singletons

### `homePage`

One Studio tab per section.

| Section | Fields | Rules |
|---|---|---|
| `hero` | `headline`, `lead`, `image` | |
| `ticker` | array of `link` | max 8 |
| `shopBy` | references to shopCategory | exactly 3 |
| `newArrivals` | references to product | max 6 |
| `featuredEdit` | `title`, `collection` reference, `items` (product references), `images` | items exactly 2, images max 2 |
| `menPicks` | references to product | max 5 |
| `womenEdit` | `image`, references to product | exactly 2 products |
| `accessories` | tiles of {`title`, product reference, `image`} | exactly 2 |
| `campaign` | `lookbook` reference, `line` | |
| `seo` | seo | |

The campaign's title and photo come from the linked lookbook. The collections band lists every collection in Studio order and needs no field.

### `aboutPage`

| Section | Fields |
|---|---|
| `hero` | `title`, `image` |
| `intro` | `statement`, `lead` |
| `philosophy` | `heading`, `body`, `detailImage` with caption, `images` (max 2) |
| `whatWeMake` | rows of {`title`, `line`, link to collection or shopCategory, `linkLabel`} |
| `closingImage` | photo |
| `seo` | seo |

The photos fanned out in each "What we make" row come from the linked collection and its products.

### `siteSettings`

| Field | Contents |
|---|---|
| `stockistUrl` | The general Planet Surf page (required) |
| `stockistNote` | "Spyderbilt is sold at Planet Surf stores and planetsurfonline.com." |
| `contactEmail` | |
| `socials` | List of {`platform`, `url`} |
| `newsletter` | {`heading`, `line`} |
| `itemDefaults` | {`care`, `delivery`, `returns`} |
| `currentLookbook` | The lookbook shown at `/lookbook` |
| `defaultSeo` | {`titleTemplate`, `description`, `image`} |

## Studio structure

1. Site settings, Home page, About page. Use the singleton registry in Studio 6.17 or later.
2. Lookbooks.
3. Products (with filtered lists by audience and by collection), Collections, Shop categories, Colours.

## What stays in code

- **All motion settings:** crop percentages, parallax strength, delays, letter speeds, widths and breakpoints.
- **The SPYDERBILT wordmark.** It is an animated logo, not copy.
- **Navigation:** routes, the header menu, and button labels and destinations. They all point at pages defined in code.
- **Fixed labels:** size ranges per audience and search group labels. There are five fixed values; they can move to `siteSettings` later if editors need them.

## Implementation notes

### Studio app

Run the Studio as its own app in a `studio/` folder and deploy it to `*.sanity.studio`, rather than embedding it at `/studio`. This is Sanity's recommended setup: builds are faster, the Studio updates itself, and TypeGen regenerates types as you edit. Point Sanity's Presentation tool at the Next app for live preview.

### Fetching with `cacheComponents`

`next.config.ts` sets `cacheComponents: true`, which `next-sanity` 13.5.2 supports:

- Create the fetcher with `defineLive({ client, serverToken, browserToken, strict: true })`, and wrap `sanityFetch` once in a shared `'use cache'` function.
- Set `cacheLife: { default: sanity }` in `next.config.ts`, importing `sanity` from `next-sanity/live/cache-life`.
- Render `<SanityLive includeDrafts={isDraftMode} />` in the root layout. Pages refresh when content is published, with no webhooks or rebuilds.
- In `generateStaticParams`, fetch with `perspective: 'published'` and `stega: false`.
- Keep `SANITY_API_READ_TOKEN` server-only. Never give it a `NEXT_PUBLIC_` name.

### Images

- Request only a width from Sanity's image CDN, and pass `hotspot.x` and `hotspot.y` as `object-position`.
- Set the loader once in `next.config.ts` with `images.loaderFile`. A loader passed per image is a function, which server components cannot pass to `next/image`. The loader should pass non-Sanity URLs through unchanged.
- Query `asset->metadata{ lqip, dimensions, palette }`:
  - `lqip` gives a blurred preview to sit under the reveal animations.
  - The palette's dominant colour can fill the frame before the photo loads.

### Click-to-edit markers ("stega")

In preview, Visual Editing hides invisible characters inside text fields. Three things read that raw text:

- `SplitText` animates letter by letter.
- `ScrubText` animates word by word.
- The `aria-label`s on headings.

Uncleaned text would create junk letters and break the title animations. To prevent that:

- Pass `stegaClean()` text into those components and labels.
- Make those headings editable with `createDataAttribute` instead.
- Also clean metadata, and any value the code compares, such as `audience === 'men'`.

### Types

Generate types with `sanity typegen` to replace the hand-written types in `lib/data.ts`. Write the queries with `defineQuery`.

### Search

Keep search in the browser, as now, and feed it a small cached product list (name, slug, category, type, fabric, colour names, collection slugs, audience) instead of the hard-coded array. Move it to server-side GROQ only if the range grows into the hundreds.

### Seeding from `lib/data.ts`

1. Create colours, then collections, then products. Find related documents by slug when setting references, and let Sanity assign document IDs.
2. Upload the 9 photos once and reuse them, setting each product's hotspot to roughly match its old crop. Real product shots can replace them later.
3. Move the routes to Sanity queries one at a time.

## Open decisions

- **Shopify sync or manual entry.** The stockist address, `planetsurfonline.com/collections/spyderbilt`, follows Shopify's URL pattern. If the store is on Shopify:
  - Sanity Connect for Shopify can sync names, photos and colours automatically.
  - Editors then add only the editorial fields: collections, category, description and looks.
  - Each item also gets a real stockist link.

  Settle this before entering products by hand.
- **Bahasa Indonesia.** Adding translations to published content later is expensive. If a second language is likely, translate fields within each document (`sanity-plugin-internationalized-array`) for product and collection text.
