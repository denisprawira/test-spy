/**
 * Spyderbilt catalogue: the seed data and the local photo library. The site presents the range;
 * it does not sell it (no prices, no bag, no wishlist), so the data model has none of those.
 *
 * The site no longer reads `products`, `collections`, `shopCategories`, `colourHex` or
 * `STOCKIST_URL` from here: it loads them from Strapi (lib/cms/catalog.ts, lookups in
 * lib/catalog.ts). They stay as the content `pnpm seed` copies into Strapi, so a change here
 * reaches the site only after `pnpm seed`. `photos`, `crops` and `nav` are still used directly
 * by the pages whose copy is not in Strapi yet (home, about, lookbook).
 */

export type Photo = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position, for photos from Strapi (set from their focus) */
  position?: string;
  /** Original file name, for photos from Strapi */
  name?: string;
};

export const photos = {
  tencelBlack: {
    src: "/images/studio-tencel-black.png",
    alt: "Man in a black Tencel tee and dark denim against a cream studio wall",
    width: 960,
    height: 1280,
  },
  oversizeBurgundy: {
    src: "/images/studio-oversize-burgundy.png",
    alt: "Man in a burgundy oversize tee and wide blue jeans in a grey studio",
    width: 960,
    height: 1280,
  },
  cropTee: {
    src: "/images/studio-crop-tee-trousers.png",
    alt: "Woman in a white cropped tee and wide beige trousers in soft daylight",
    width: 960,
    height: 1280,
  },
  jihanDress: {
    src: "/images/jihan-dress-walk.png",
    alt: "Woman in a black mini dress walking past a sunlit concrete wall",
    width: 960,
    height: 1280,
  },
  kidsJump: {
    src: "/images/kids-jump.png",
    alt: "Kid mid-jump in a black graphic tee and rolled denim shorts",
    width: 960,
    height: 1280,
  },
  backpack: {
    src: "/images/street-backpack.png",
    alt: "Man in a white tee wearing a black backpack on a tree-lined street",
    width: 960,
    height: 1280,
  },
  tote: {
    src: "/images/street-tote.png",
    alt: "Woman carrying a tan leather tote on a city crossing",
    width: 960,
    height: 1280,
  },
  nightStreet: {
    src: "/images/night-street.png",
    alt: "Young man in an oversize black tee walking down a lantern-lit street at night",
    width: 1536,
    height: 864,
  },
  baliGroup: {
    src: "/images/hero-bali-group.png",
    alt: "Three friends in oversize tees and wide denim on a Balinese temple street at golden hour",
    width: 1536,
    height: 864,
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/** A photo from the local library (by key) or from Strapi (the photo itself). */
export type PhotoRef = PhotoKey | Photo;

export function resolvePhoto(ref: PhotoRef): Photo {
  return typeof ref === "string" ? photos[ref] : ref;
}

/**
 * Figma crops a shared photo differently per card. Values are percentages of
 * the frame: the image is sized `size`% and offset by `left`/`top`%.
 */
export type Crop = { size: number; left: number; top: number };

export const crops = {
  zoomTop: { size: 142.86, left: -21.43, top: -2.86 },
  lowLeft: { size: 116.28, left: 0, top: -16.28 },
  mid: { size: 121.95, left: -10.98, top: -4.88 },
  legs: { size: 200, left: -50, top: -96 },
  torso: { size: 142.86, left: -21.43, top: 0 },
} satisfies Record<string, Crop>;

export type Audience = "men" | "women" | "kids" | "youth" | "accessories";

export type CollectionSlug =
  | "tencel"
  | "oversize"
  | "denim"
  | "dresses"
  | "shirts-and-koko"
  | "kids-and-youth"
  | "bags-and-accessories";

/** A product as seeded into Strapi. The site's own Product type is in lib/catalog.ts. */
export type ProductSeed = {
  slug: string;
  name: string;
  audience: Audience;
  /** Short category line used on cards, e.g. "Men, T-shirt" */
  meta: string;
  /** Long type used on the spec sheet */
  type: string;
  fabric: string;
  colourways: string[];
  /** Whether cards print the colourways line (the design shows it on some) */
  showColours?: boolean;
  collections: CollectionSlug[];
  photo: PhotoKey;
  crop?: Crop;
  description?: string;
};

export const colourHex: Record<string, string> = {
  Black: "#121214",
  White: "#f5f2ed",
  "Off-white": "#ebe5d8",
  Blue: "#3b5878",
  Navy: "#1d2740",
  Burgundy: "#5a1b24",
  Green: "#2e5a3b",
  Brown: "#6a4a30",
  Tan: "#a8743f",
};

export const products: ProductSeed[] = [
  // Tencel
  {
    slug: "zordam-tencel-men-tee",
    name: "Zordam Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Black", "White"],
    collections: ["tencel"],
    photo: "tencelBlack",
  },
  {
    slug: "haru-tencel-men-tee",
    name: "Haru Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Black", "Navy"],
    collections: ["tencel"],
    photo: "tencelBlack",
    crop: crops.mid,
  },
  {
    slug: "luna-tencel-ladies-crop-tee",
    name: "Luna Tencel Ladies Crop Tee",
    audience: "women",
    meta: "Women, cropped tee",
    type: "Cropped tee",
    fabric: "Tencel",
    colourways: ["White", "Black"],
    collections: ["tencel"],
    photo: "cropTee",
    crop: crops.zoomTop,
  },
  {
    slug: "reclamate-tencel-ladies-tee",
    name: "Reclamate Tencel Ladies Tee",
    audience: "women",
    meta: "Women, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["White"],
    collections: ["tencel"],
    photo: "cropTee",
    crop: crops.lowLeft,
  },
  {
    slug: "sergei-tencel-men-tee",
    name: "Sergei Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Black", "White"],
    showColours: true,
    collections: ["tencel"],
    photo: "tencelBlack",
    description:
      "A short-sleeve men’s tee in Tencel, in Black or White. Soft, cool and easy to wear from morning to late.",
  },
  {
    slug: "avery-tencel-men-tee",
    name: "Avery Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Black"],
    collections: ["tencel"],
    photo: "tencelBlack",
    crop: crops.mid,
  },
  {
    slug: "crimson-tencel-men-tee",
    name: "Crimson Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Burgundy"],
    collections: ["tencel"],
    photo: "oversizeBurgundy",
    crop: crops.zoomTop,
  },
  {
    slug: "pilgrim-tencel-men-tee",
    name: "Pilgrim Tencel Men Tee",
    audience: "men",
    meta: "Men, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Blue", "Black", "Burgundy"],
    showColours: true,
    collections: ["tencel"],
    photo: "oversizeBurgundy",
    crop: crops.lowLeft,
  },
  {
    slug: "bits-tencel-ladies-tee",
    name: "Bits Tencel Ladies Tee",
    audience: "women",
    meta: "Women, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Brown", "Green"],
    showColours: true,
    collections: ["tencel"],
    photo: "cropTee",
  },
  {
    slug: "pilgrim-tencel-ladies-tee",
    name: "Pilgrim Tencel Ladies Tee",
    audience: "women",
    meta: "Women, T-shirt",
    type: "Short-sleeve tee",
    fabric: "Tencel",
    colourways: ["Green", "Burgundy", "Navy"],
    showColours: true,
    collections: ["tencel"],
    photo: "cropTee",
    crop: crops.mid,
  },
  {
    slug: "devinic-tencel-kids-tee",
    name: "Devinic Tencel Kids Tee",
    audience: "kids",
    meta: "Kids, T-shirt",
    type: "Short-sleeve graphic tee",
    fabric: "Tencel",
    colourways: ["Black", "White"],
    showColours: true,
    collections: ["tencel", "kids-and-youth"],
    photo: "kidsJump",
    crop: crops.zoomTop,
  },
  {
    slug: "revolt-tencel-youth-tee",
    name: "Revolt Tencel Youth Tee",
    audience: "youth",
    meta: "Youth, T-shirt",
    type: "Short-sleeve graphic tee",
    fabric: "Tencel",
    colourways: ["Burgundy", "Blue", "Off-white"],
    showColours: true,
    collections: ["tencel", "kids-and-youth"],
    photo: "kidsJump",
    crop: crops.lowLeft,
  },
  // Oversize
  {
    slug: "trilogy-oversize-men-tee",
    name: "Trilogy Oversize Men Tee",
    audience: "men",
    meta: "Men, oversize tee",
    type: "Oversize tee, dropped shoulder",
    fabric: "Heavy cotton jersey",
    colourways: ["Burgundy", "Black"],
    collections: ["oversize"],
    photo: "oversizeBurgundy",
  },
  {
    slug: "chromium-oversize-men-tee",
    name: "Chromium Oversize Men Tee",
    audience: "men",
    meta: "Men, oversize tee",
    type: "Oversize tee, dropped shoulder",
    fabric: "Heavy cotton jersey",
    colourways: ["Black", "Blue"],
    showColours: true,
    collections: ["oversize"],
    photo: "oversizeBurgundy",
    crop: crops.lowLeft,
  },
  // Shirts and koko
  {
    slug: "bruns-men-shirt",
    name: "Bruns Men Shirt",
    audience: "men",
    meta: "Men, shirt",
    type: "Short-sleeve shirt, boxy fit",
    fabric: "Cotton poplin",
    colourways: ["Burgundy"],
    collections: ["shirts-and-koko"],
    photo: "oversizeBurgundy",
  },
  // Denim
  {
    slug: "cordumon-men-pants-denim",
    name: "Cordumon Men Pants Denim",
    audience: "men",
    meta: "Men, denim",
    type: "Relaxed straight jeans",
    fabric: "Raw denim",
    colourways: ["Blue", "Navy"],
    showColours: true,
    collections: ["denim"],
    photo: "oversizeBurgundy",
    crop: crops.mid,
  },
  {
    slug: "harsley-ladies-pants",
    name: "Harsley Ladies Pants",
    audience: "women",
    meta: "Women, trousers",
    type: "Wide-leg pleated trousers",
    fabric: "Cotton twill",
    colourways: ["Tan"],
    collections: ["denim"],
    photo: "cropTee",
  },
  // Dresses
  {
    slug: "jihan-mini-dress",
    name: "Jihan Mini Dress",
    audience: "women",
    meta: "Women, dress",
    type: "Short-sleeve mini dress",
    fabric: "Tencel blend",
    colourways: ["Black"],
    collections: ["dresses"],
    photo: "jihanDress",
    crop: crops.lowLeft,
  },
  // Bags and accessories
  {
    slug: "blazze-men-backpack",
    name: "Blazze Men Backpack",
    audience: "accessories",
    meta: "Accessories, backpack",
    type: "Everyday backpack",
    fabric: "Recycled nylon",
    colourways: ["Black"],
    collections: ["bags-and-accessories"],
    photo: "backpack",
  },
  {
    slug: "milano-ladies-tote-bag",
    name: "Milano Ladies Tote Bag",
    audience: "accessories",
    meta: "Accessories, handbag",
    type: "Structured tote bag",
    fabric: "Vegan leather",
    colourways: ["Tan"],
    collections: ["bags-and-accessories"],
    photo: "tote",
  },
];

/** A collection as seeded into Strapi. The site's own Collection type is in lib/catalog.ts. */
export type CollectionSeed = {
  slug: CollectionSlug;
  name: string;
  /** One-liner used in the green index band */
  line: string;
  /** One-liner used on the collection tiles */
  tileLine: string;
  story: string;
  facts: { label: string; value: string }[];
  photo: PhotoKey;
  crop?: Crop;
  /** Caption under the lead look on the collection page */
  lookCaption: string;
  /** object-position for the wide 1440×640 hero poster */
  heroPosition?: string;
};

export const collections: CollectionSeed[] = [
  {
    slug: "tencel",
    name: "Tencel",
    line: "Tees in a soft, cool fabric",
    tileLine: "Tees in a soft, cool fabric",
    story:
      "Tees cut in Tencel, for men, women and kids. Soft against the skin, cool in the heat, easy from morning to late.",
    facts: [
      { label: "For", value: "Men, women, kids, youth" },
      { label: "Fabric", value: "Tencel" },
      { label: "Fits", value: "Regular, raglan, cropped" },
      { label: "Colours", value: "Black, white, blue, navy, burgundy, green, brown" },
    ],
    photo: "tencelBlack",
    lookCaption: "Zordam Tencel Men Tee, styled with Cordumon denim",
    heroPosition: "50% 24%",
  },
  {
    slug: "oversize",
    name: "Oversize",
    line: "Relaxed, dropped-shoulder tees",
    tileLine: "Relaxed, dropped-shoulder tees",
    story:
      "Heavy tees with a dropped shoulder and room to move. Made to be lived in, washed hard and worn loud.",
    facts: [
      { label: "For", value: "Men, women" },
      { label: "Fabric", value: "Heavy cotton jersey" },
      { label: "Fits", value: "Oversize, boxy" },
      { label: "Colours", value: "Black, burgundy, blue" },
    ],
    photo: "oversizeBurgundy",
    lookCaption: "Trilogy Oversize Men Tee, Cordumon denim",
    heroPosition: "50% 22%",
  },
  {
    slug: "denim",
    name: "Denim",
    line: "Straight and relaxed jeans, shorts",
    tileLine: "Straight and relaxed jeans, shorts",
    story:
      "Denim that holds its line. Straight and relaxed legs in raw and washed blues, plus shorts for the heat.",
    facts: [
      { label: "For", value: "Men, women" },
      { label: "Fabric", value: "Raw and washed denim, cotton twill" },
      { label: "Fits", value: "Straight, relaxed, wide" },
      { label: "Colours", value: "Blue, navy, tan" },
    ],
    photo: "oversizeBurgundy",
    crop: crops.legs,
    lookCaption: "Cordumon Men Pants Denim",
    heroPosition: "50% 74%",
  },
  {
    slug: "dresses",
    name: "Dresses",
    line: "Mini, midi and maxi",
    tileLine: "Mini, midi and maxi",
    story: "Mini, midi and maxi dresses, cut to move. Easy shapes for long days and late nights.",
    facts: [
      { label: "For", value: "Women" },
      { label: "Fabric", value: "Tencel blend, cotton" },
      { label: "Fits", value: "Mini, midi, maxi" },
      { label: "Colours", value: "Black" },
    ],
    photo: "jihanDress",
    lookCaption: "Jihan Mini Dress",
    heroPosition: "50% 34%",
  },
  {
    slug: "shirts-and-koko",
    name: "Shirts and koko",
    line: "Short sleeve, boxy and koko collars",
    tileLine: "Boxy fits and koko collars",
    story:
      "Short-sleeve shirts with a boxy fit and the koko collar. Buttoned up or worn open over a tee.",
    facts: [
      { label: "For", value: "Men, women" },
      { label: "Fabric", value: "Cotton poplin" },
      { label: "Fits", value: "Boxy, relaxed" },
      { label: "Colours", value: "Burgundy, white" },
    ],
    photo: "cropTee",
    crop: crops.torso,
    lookCaption: "Bruns Men Shirt",
    heroPosition: "50% 22%",
  },
  {
    slug: "kids-and-youth",
    name: "Kids and youth",
    line: "Tees and shirts for smaller sizes",
    tileLine: "Tees and shirts in smaller sizes",
    story:
      "The same attitude in smaller sizes. Graphic tees and easy shirts made for jumping, running and growing.",
    facts: [
      { label: "For", value: "Kids, youth" },
      { label: "Fabric", value: "Tencel, cotton" },
      { label: "Fits", value: "Regular, relaxed" },
      { label: "Colours", value: "Black, white, burgundy, blue, off-white" },
    ],
    photo: "kidsJump",
    lookCaption: "Devinic Tencel Kids Tee",
    heroPosition: "50% 30%",
  },
  {
    slug: "bags-and-accessories",
    name: "Bags and accessories",
    line: "Backpacks, totes, wallets, hats, belts",
    tileLine: "Backpacks, totes, wallets, hats, belts",
    story:
      "Backpacks, totes, wallets, hats and belts. The bags that carry the day and the small things that finish it.",
    facts: [
      { label: "For", value: "Men, women" },
      { label: "Materials", value: "Recycled nylon, vegan leather" },
      { label: "Types", value: "Backpacks, totes, wallets, hats, belts" },
      { label: "Colours", value: "Black, tan" },
    ],
    photo: "backpack",
    lookCaption: "Blazze Men Backpack",
    heroPosition: "50% 42%",
  },
];

export const shopCategories = [
  {
    slug: "men",
    name: "Men",
    line: "Tencel tees, oversize cuts, shirts and raw denim.",
    audiences: ["men"],
    photo: "oversizeBurgundy",
  },
  {
    slug: "women",
    name: "Women",
    line: "Mini dresses, cropped tees and wide-leg trousers, cut to move.",
    audiences: ["women"],
    photo: "jihanDress",
  },
  {
    slug: "kids",
    name: "Kids",
    line: "Graphic tees and easy shirts in smaller sizes.",
    audiences: ["kids", "youth"],
    photo: "kidsJump",
  },
  {
    slug: "accessories",
    name: "Accessories",
    line: "Backpacks, totes, wallets, hats and belts.",
    audiences: ["accessories"],
    photo: "tote",
  },
] as const satisfies {
  slug: string;
  name: string;
  line: string;
  audiences: Audience[];
  photo: PhotoKey;
}[];

export type ShopCategory = (typeof shopCategories)[number];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/shop/men", label: "Men" },
  { href: "/shop/women", label: "Women" },
  { href: "/shop/kids", label: "Kids" },
  { href: "/shop/accessories", label: "Accessories" },
  { href: "/collections", label: "Collections" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/about", label: "About" },
] as const;

export const STOCKIST_URL = "https://www.planetsurfonline.com/collections/spyderbilt";

/** Close-up crops of the item photo for the gallery's detail row (Figma 27:311). */
export const detailCrops: Crop[] = [
  { size: 200, left: -50, top: -20 },
  { size: 250, left: -80, top: -55 },
  { size: 166.67, left: -33.33, top: -66.67 },
];
