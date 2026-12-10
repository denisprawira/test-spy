/**
 * The catalogue as the site uses it: products, collections and shop categories, loaded from Strapi
 * (lib/cms/catalog.ts), with the lookups and search built on them.
 *
 * - Server components: `const catalog = await getCatalog()` from "@/lib/cms/catalog".
 * - Client components: `const catalog = useCatalog()` from "@/components/site/CatalogProvider".
 */
import { photos, type Audience, type Crop, type Photo, type PhotoKey } from "@/lib/data";

export type { Audience, Crop, Photo };

export type Product = {
  slug: string;
  name: string;
  audience: Audience;
  /** Short category line used on cards, e.g. "Men, T-shirt" */
  meta: string;
  /** Long type used on the spec sheet */
  type: string;
  fabric: string;
  colourways: string[];
  /** Whether cards print the colourways line */
  showColours?: boolean;
  /** Collection slugs */
  collections: string[];
  photo: Photo;
  crop?: Crop;
  description?: string;
};

export type Collection = {
  slug: string;
  name: string;
  /** One-liner used in the green index band */
  line: string;
  /** One-liner used on the collection tiles */
  tileLine: string;
  story: string;
  facts: { label: string; value: string }[];
  photo: Photo;
  crop?: Crop;
  /** Caption under the lead look on the collection page */
  lookCaption: string;
  /** object-position for the wide 1440×640 hero poster */
  heroPosition?: string;
};

export type ShopCategory = {
  slug: string;
  name: string;
  line: string;
  audiences: Audience[];
  photo: Photo;
};

/** Everything loaded from Strapi. Plain data, so the server can hand it to client components. */
export type CatalogData = {
  products: Product[];
  collections: Collection[];
  shopCategories: ShopCategory[];
  /** Colour name → hex, for the colourway swatches */
  colourHex: Record<string, string>;
  /** Where the range is sold (site settings) */
  stockistUrl: string;
};

export type Catalog = ReturnType<typeof createCatalog>;

/** Whether a product's photo is the given photo from the local library (matched by file name). */
function isPhoto(photo: Photo, key: PhotoKey) {
  const fileName = (src: string) => src.slice(src.lastIndexOf("/") + 1);
  return (photo.name ?? fileName(photo.src)) === fileName(photos[key].src);
}

export function createCatalog(data: CatalogData) {
  const { products, collections, shopCategories } = data;

  const getProduct = (slug: string) => products.find((p) => p.slug === slug);

  const productsBySlugs = (slugs: string[]) =>
    slugs.map((s) => getProduct(s)).filter((p): p is Product => Boolean(p));

  const getCollection = (slug: string) => collections.find((c) => c.slug === slug);

  const productsInCollection = (slug: string) => products.filter((p) => p.collections.includes(slug));

  const nextCollection = (slug: string) => {
    const i = collections.findIndex((c) => c.slug === slug);
    return collections[(i + 1) % collections.length];
  };

  const getShopCategory = (slug: string) => shopCategories.find((c) => c.slug === slug);

  const productsForCategory = (category: ShopCategory) =>
    products.filter((p) => category.audiences.includes(p.audience));

  /**
   * "Styled with": a look photo plus three pieces from other families. The Sergei
   * page in Figma pairs the tee with Cordumon denim, the Bruns shirt and the
   * Blazze backpack; other items follow the same recipe.
   */
  function styledWith(p: Product): { photo: PhotoKey; items: Product[] } {
    const pick = (slugs: string[]) => productsBySlugs(slugs.filter((s) => s !== p.slug)).slice(0, 3);
    if (p.audience === "women") {
      return {
        photo: isPhoto(p.photo, "jihanDress") ? "cropTee" : "jihanDress",
        items: pick(["harsley-ladies-pants", "jihan-mini-dress", "milano-ladies-tote-bag", "luna-tencel-ladies-crop-tee"]),
      };
    }
    if (p.audience === "kids" || p.audience === "youth") {
      return {
        photo: "kidsJump",
        items: pick(["revolt-tencel-youth-tee", "devinic-tencel-kids-tee", "blazze-men-backpack", "cordumon-men-pants-denim"]),
      };
    }
    if (p.audience === "accessories") {
      const tote = isPhoto(p.photo, "tote");
      return {
        photo: tote ? "cropTee" : "oversizeBurgundy",
        items: pick(
          tote
            ? ["luna-tencel-ladies-crop-tee", "harsley-ladies-pants", "jihan-mini-dress"]
            : ["trilogy-oversize-men-tee", "cordumon-men-pants-denim", "sergei-tencel-men-tee"],
        ),
      };
    }
    return {
      photo: isPhoto(p.photo, "oversizeBurgundy") ? "tencelBlack" : "oversizeBurgundy",
      items: pick(["cordumon-men-pants-denim", "bruns-men-shirt", "blazze-men-backpack", "sergei-tencel-men-tee"]),
    };
  }

  /** Other pieces from the item's first collection, topped up from the range. */
  function moreFrom(p: Product, count = 6) {
    const own = productsInCollection(p.collections[0]).filter((x) => x.slug !== p.slug);
    const rest = products.filter((x) => x.slug !== p.slug && !own.includes(x));
    return [...own, ...rest].slice(0, count);
  }

  function searchProducts(query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return { items: [] as Product[], categories: [] as string[] };
    const terms = q.split(/\s+/);
    const items = products.filter((p) => {
      const hay = [p.name, p.meta, p.type, p.fabric, p.colourways.join(" "), p.collections.join(" "), p.audience]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    const categories = [...new Set(items.map((p) => searchCategoryLabels[p.audience]))];
    return { items, categories };
  }

  /** Small "did you mean": the closest catalogue word by edit distance. */
  function suggestQuery(query: string) {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return null;
    const vocab = new Set<string>();
    for (const p of products) {
      for (const w of `${p.name} ${p.meta} ${p.fabric} ${p.type}`.toLowerCase().split(/[^a-z-]+/)) {
        if (w.length > 2) vocab.add(w);
      }
    }
    for (const c of collections) vocab.add(c.slug.split("-")[0]);
    let best: { word: string; d: number } | null = null;
    for (const w of vocab) {
      const d = editDistance(q, w);
      if (d <= Math.max(1, Math.floor(w.length / 3)) && (!best || d < best.d)) best = { word: w, d };
    }
    return best?.word ?? null;
  }

  return {
    ...data,
    getProduct,
    productsBySlugs,
    getCollection,
    productsInCollection,
    nextCollection,
    getShopCategory,
    productsForCategory,
    styledWith,
    moreFrom,
    searchProducts,
    suggestQuery,
  };
}

/* ───────────── Helpers that need no catalogue ───────────── */

export function describeProduct(p: Product) {
  if (p.description) return p.description;
  const colours =
    p.colourways.length > 1
      ? `${p.colourways.slice(0, -1).join(", ")} or ${p.colourways.at(-1)}`
      : p.colourways[0];
  return `${p.type} in ${p.fabric.toLowerCase()}, in ${colours}. Made to be worn hard and often, from morning to late.`;
}

export function sizesFor(p: Product) {
  if (p.audience === "accessories") return "One size";
  if (p.audience === "kids") return "Kids 4 to 12";
  if (p.audience === "youth") return "Youth 12 to 16";
  return "International S, M, L and two larger sizes";
}

export function sizesShort(p: Product) {
  if (p.audience === "accessories") return "One size";
  if (p.audience === "kids") return "4 to 12";
  if (p.audience === "youth") return "12 to 16";
  return "S, M, L and two larger";
}

export function audienceLabel(a: Audience) {
  return a === "accessories" ? "Men and women" : a[0].toUpperCase() + a.slice(1);
}

const searchCategoryLabels: Record<Audience, string> = {
  men: "Men’s T-shirts",
  women: "Women’s T-shirts",
  kids: "Kids’ T-shirts",
  youth: "Youth T-shirts",
  accessories: "Bags and accessories",
};

function editDistance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}
