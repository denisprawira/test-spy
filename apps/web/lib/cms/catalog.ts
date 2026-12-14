/**
 * Loads the catalogue from Strapi and turns it into the shapes the site's components use
 * (lib/catalog.ts). Server only.
 */
import { cacheLife, cacheTag } from "next/cache";
import {
  createCatalog,
  type CatalogData,
  type Collection,
  type Photo,
  type Product,
  type ShopCategory,
} from "@/lib/catalog";
import { cms, CMS_URL } from "./client";
import type { components } from "./schema";

type Schemas = components["schemas"];
type PhotoField = Schemas["SharedPhotoComponent"];

/** Cache tag on everything loaded from Strapi: `revalidateTag(CMS_TAG)` reloads it. */
export const CMS_TAG = "cms";

/**
 * Cache lifetime while developing: Strapi is asked again a second after the last fetch, so an
 * edit shows on the next reload or two. `stale` and `expire` stay at 300 seconds because Next
 * treats anything shorter as request-time data: the root layout could then no longer be
 * prerendered, and dev shows a "Blocking Route" error. Next's built-in "seconds" profile is
 * that short, so it can't be used here.
 */
const DEV_CACHE_LIFE = { stale: 300, revalidate: 1, expire: 300 };

/**
 * How long a "use cache" function keeps Strapi content: about a second while developing, a
 * minute in production. Call it inside the cached function.
 */
export function cmsCacheLife() {
  if (process.env.NODE_ENV === "development") cacheLife(DEV_CACHE_LIFE);
  else cacheLife("minutes");
}

/** Strapi stores a photo's focus as a word; the site positions photos with CSS object-position. */
const FOCUS_POSITION: Record<NonNullable<PhotoField["focus"]>, string | undefined> = {
  center: undefined,
  top: "50% 20%",
  bottom: "50% 80%",
  left: "20% 50%",
  right: "80% 50%",
};

/** The catalogue with its lookups, for server components. */
export async function getCatalog() {
  return createCatalog(await getCatalogData());
}

/**
 * Everything the catalogue needs, in five requests. Cached: reloaded at most once a minute,
 * or at once on `revalidateTag(CMS_TAG)`.
 */
export async function getCatalogData(): Promise<CatalogData> {
  "use cache";
  cmsCacheLife();
  cacheTag(CMS_TAG);

  const [products, collections, shopCategories, colours, settings] = await Promise.all([
    allPages<Schemas["Product"]>("products", (page) =>
      cms.GET("/products", {
        params: {
          query: {
            ...pageQuery(page),
            sort: "createdAt:asc",
            populate: ["colourways", "collections", "mainImage.image"],
          },
        },
      }),
    ),
    allPages<Schemas["Collection"]>("collections", (page) =>
      cms.GET("/collections", {
        params: { query: { ...pageQuery(page), sort: "position:asc", populate: ["facts", "heroImage.image"] } },
      }),
    ),
    allPages<Schemas["ShopCategory"]>("shop categories", (page) =>
      cms.GET("/shop-categories", {
        params: { query: { ...pageQuery(page), sort: "position:asc", populate: ["audiences", "image.image"] } },
      }),
    ),
    allPages<Schemas["Colour"]>("colours", (page) => cms.GET("/colours", { params: { query: pageQuery(page) } })),
    requestIfPublished("site settings", cms.GET("/site-setting")),
  ]);

  return {
    products: products.map(toProduct),
    collections: collections.map(toCollection),
    shopCategories: shopCategories.map(toShopCategory),
    colourHex: Object.fromEntries(colours.map((c) => [c.name, c.hex])),
    stockistUrl: settings?.data?.stockistUrl ?? "",
  };
}

/** A slug no entry has: what slugParams gives while Strapi has no entries yet. */
export const PLACEHOLDER_SLUG = "__no-entries-yet__";

/**
 * generateStaticParams for a [slug] page. With Cache Components an empty list fails the build
 * (next/dist/docs/messages/empty-generate-static-params.md), so while Strapi has no entries yet,
 * such as a new deploy before its content is copied over, this returns one placeholder slug.
 * The page's lookup doesn't find it and renders the not-found page.
 */
export function slugParams(slugs: string[]) {
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

/* ───────────── Strapi → site shapes ───────────── */

const CMS_ORIGIN = new URL(CMS_URL).origin;

export function toPhoto(field: PhotoField | undefined, owner: string): Photo {
  const image = field?.image;
  if (!field || !image?.url || !image.width || !image.height) {
    throw new Error(`${owner} has no image in Strapi. Add one in the admin panel, then publish it again.`);
  }
  return {
    // The MinIO upload provider stores full URLs; Strapi's local provider stores paths like /uploads/….
    src: image.url.startsWith("/") ? `${CMS_ORIGIN}${image.url}` : image.url,
    alt: field.alt || image.alternativeText || "",
    width: image.width,
    height: image.height,
    position: FOCUS_POSITION[field.focus ?? "center"],
    name: image.name,
  };
}

const capitalise = (word: string) => word[0].toUpperCase() + word.slice(1);

function toProduct(p: Schemas["Product"]): Product {
  return {
    slug: p.slug,
    name: p.name,
    audience: p.audience,
    meta: `${capitalise(p.audience)}, ${p.category}`,
    type: p.type,
    fabric: p.fabric,
    colourways: p.colourways.map((c) => c.name),
    // Strapi has no field for this card detail: print the colours when there is a choice of them.
    showColours: p.colourways.length > 1,
    collections: p.collections.map((c) => c.slug),
    photo: toPhoto(p.mainImage, `Product "${p.slug}"`),
    description: p.description || undefined,
  };
}

function toCollection(c: Schemas["Collection"]): Collection {
  const photo = toPhoto(c.heroImage, `Collection "${c.slug}"`);
  return {
    slug: c.slug,
    name: c.name,
    line: c.tagline,
    tileLine: c.tagline,
    story: c.story,
    facts: (c.facts ?? []).map((f) => ({ label: f.label ?? "", value: f.value ?? "" })),
    photo,
    lookCaption: c.lookCaption ?? "",
    heroPosition: photo.position,
  };
}

function toShopCategory(c: Schemas["ShopCategory"]): ShopCategory {
  return {
    slug: c.slug,
    name: c.name,
    line: c.tagline,
    audiences: c.audiences.flatMap((a) => (a.audience ? [a.audience] : [])),
    photo: toPhoto(c.image, `Shop category "${c.slug}"`),
  };
}

/* ───────────── Requests ───────────── */

/** Strapi's largest page (maxLimit in apps/cms/config/api.ts). */
const PAGE_SIZE = 100;

const pageQuery = (page: number) => ({ "pagination[page]": page, "pagination[pageSize]": PAGE_SIZE });

type Result<T> = { data?: T; error?: unknown; response: Response };
type ListBody<T> = { data?: T[]; meta?: { pagination?: { pageCount?: number } } };

/** Every entry of a collection type, page by page. */
async function allPages<T>(what: string, fetchPage: (page: number) => Promise<Result<ListBody<T>>>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page++) {
    const body = await request(what, fetchPage(page));
    items.push(...(body.data ?? []));
    if (page >= (body.meta?.pagination?.pageCount ?? 1)) return items;
  }
}

/** Awaits one request, and turns a failure into an error that says what to do. */
export async function request<T>(what: string, call: Promise<Result<T>>): Promise<T> {
  return (await load(what, call, false)) as T;
}

/**
 * Like `request`, for a single type that may not exist yet: Strapi answers 404 until it is
 * filled in and published (a new, empty Strapi has none). Gives undefined then, so the site
 * still builds. Every other failure is still an error.
 */
export async function requestIfPublished<T>(what: string, call: Promise<Result<T>>): Promise<T | undefined> {
  return load(what, call, true);
}

async function load<T>(what: string, call: Promise<Result<T>>, allowMissing: boolean): Promise<T | undefined> {
  let result: Result<T>;
  try {
    result = await call;
  } catch (cause) {
    throw new Error(
      `Cannot reach Strapi at ${CMS_URL} to load ${what}. Start it with \`pnpm dev\` from the repo root, or set CMS_URL.`,
      { cause },
    );
  }
  if (result.error !== undefined || result.data === undefined) {
    const status = result.response.status;
    if (allowMissing && status === 404) return undefined;
    const hint =
      status === 403 || status === 401
        ? " The site may not read it: restart Strapi (it gives the Public role read access when it starts) or set CMS_TOKEN."
        : status === 404
          ? " Strapi has no entry for it: run `pnpm seed` locally, or copy your content to a deployed Strapi with `strapi transfer` (docs/05)."
          : "";
    throw new Error(`Strapi answered ${status} when loading ${what}.${hint}`);
  }
  return result.data;
}
