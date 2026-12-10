// Shapes of the seed content in pages.mts. The seeder (index.mts) turns them into Strapi entries.
// References are slugs from apps/web/lib/data.ts; photos are keys of its `photos`.
import type { PhotoKey } from '../../../web/lib/data.ts';

/** shared.photo `focus`: the part of the photo to keep in view (CSS object-position). */
export type Focus = 'center' | 'top' | 'bottom' | 'left' | 'right';

/** A photo from `photos` in lib/data.ts. `alt` defaults to that photo's alt text. */
export type PhotoSeed = { photo: PhotoKey; focus?: Focus; alt?: string };

export type SeoSeed = { title?: string; description?: string; image?: PhotoSeed };

/** shared.look: a photo and what it links to (product slugs, collection slugs). */
export type LookSeed = { image: PhotoSeed; products?: string[]; collections?: string[] };

/** One lookbook spread (dynamic zone `spreads`). */
export type SpreadSeed =
  | { section: 'look-pair'; line?: string; looks: [LookSeed, LookSeed] }
  | { section: 'chapter'; title: string; image: PhotoSeed }
  | { section: 'look-set'; looks: LookSeed[] }
  | { section: 'statement'; text: string; look: LookSeed };

export type LookbookSeed = {
  title: string;
  slug: string;
  lead?: string;
  coverImage: PhotoSeed;
  spreads: SpreadSeed[];
  seo?: SeoSeed;
};

/** A home page ticker link (dynamic zone `ticker`), to an entry by slug. */
export type TickerLinkSeed = {
  to: 'product' | 'collection' | 'shop-category' | 'lookbook';
  label: string;
  slug: string;
};

export type HomePageSeed = {
  hero?: { headline?: string; lead?: string; image?: PhotoSeed };
  ticker?: TickerLinkSeed[];
  /** Shop category slugs, exactly 3. */
  shopBy: string[];
  /** Product slugs, up to 6. */
  newArrivals?: string[];
  featuredEdit?: { title?: string; collection?: string; items?: string[]; images?: PhotoSeed[] };
  /** Men's product slugs, up to 5. */
  menPicks?: string[];
  womenEdit?: { image?: PhotoSeed; items?: string[] };
  /** Exactly 2 tiles. */
  accessories: { title?: string; product?: string; image?: PhotoSeed }[];
  campaign?: { lookbook?: string; line?: string };
  seo?: SeoSeed;
};

export type AboutPageSeed = {
  hero?: { title?: string; image?: PhotoSeed };
  intro?: { statement?: string; lead?: string };
  philosophy?: {
    heading?: string;
    body?: string;
    detailImage?: PhotoSeed;
    detailCaption?: string;
    images?: PhotoSeed[];
  };
  /** Each row links a collection or a shop category, by slug. */
  whatWeMake?: { title?: string; line?: string; collection?: string; shopCategory?: string; linkLabel?: string }[];
  closingImage?: PhotoSeed;
  seo?: SeoSeed;
};

/** Site settings, apart from `stockistUrl`, which comes from STOCKIST_URL in lib/data.ts. */
export type SiteSettingsSeed = {
  stockistNote?: string;
  contactEmail?: string;
  socials?: { platform: string; url: string }[];
  newsletter?: { heading?: string; line?: string };
  itemDefaults?: { care?: string; delivery?: string; returns?: string };
  /** Lookbook slug. */
  currentLookbook?: string;
  defaultSeo?: { titleTemplate?: string; description?: string; image?: PhotoSeed };
};
