// Seed content for the lookbook and the singletons (site settings, home page, about page),
// transcribed from what apps/web hard-codes in its components. Paths below are under apps/web.
import type { AboutPageSeed, HomePageSeed, LookbookSeed, SiteSettingsSeed } from './types.mts';

// Source: app/lookbook/page.tsx, components/lookbook/LookbookCover.tsx, components/lookbook/Spreads.tsx
export const lookbook = {
  // Source: components/lookbook/LookbookCover.tsx:51 (h1 aria-label)
  title: 'Street season',
  // The site has no lookbook slug (it lives at /lookbook): derived from the title.
  slug: 'street-season',
  // Source: components/lookbook/LookbookCover.tsx:9
  lead: 'A lookbook in oversize tees, Tencel, raw denim and the bags that carry the day.',
  // Source: components/lookbook/LookbookCover.tsx:41 (position "50% 30%")
  coverImage: { photo: 'nightStreet', focus: 'top' },
  spreads: [
    // Source: components/lookbook/Spreads.tsx:27 (PairSpread)
    {
      section: 'look-pair',
      // Source: components/lookbook/Spreads.tsx:55
      line: 'Cut to move, made to be worn hard and often.',
      looks: [
        // Source: components/lookbook/Spreads.tsx:41-42
        { image: { photo: 'jihanDress' }, products: ['jihan-mini-dress'] },
        // Source: components/lookbook/Spreads.tsx:59-63
        {
          image: { photo: 'cropTee' },
          products: ['luna-tencel-ladies-crop-tee', 'harsley-ladies-pants'],
        },
      ],
    },
    // Source: components/lookbook/Spreads.tsx:80 (FullBleed); photo at :101 (position "50% 40%"), title at :111
    {
      section: 'chapter',
      title: 'Out together',
      image: { photo: 'baliGroup' },
    },
    // Source: components/lookbook/Spreads.tsx:135-157 (ThreeUp)
    {
      section: 'look-set',
      looks: [
        { image: { photo: 'backpack' }, products: ['blazze-men-backpack'] },
        { image: { photo: 'tote' }, products: ['milano-ladies-tote-bag'] },
        // Source: components/lookbook/Spreads.tsx:152 (links to the collection, not a product)
        { image: { photo: 'kidsJump' }, collections: ['kids-and-youth'] },
      ],
    },
    // Source: components/lookbook/Spreads.tsx:214 (Statement)
    {
      section: 'statement',
      // Source: components/lookbook/Spreads.tsx:221
      text: 'Loud on the street. Easy at home.',
      // Source: components/lookbook/Spreads.tsx:225-229
      look: {
        image: { photo: 'oversizeBurgundy' },
        products: ['trilogy-oversize-men-tee', 'cordumon-men-pants-denim'],
      },
    },
  ],
  // Source: app/lookbook/page.tsx:10-13
  seo: {
    title: 'Lookbook: Street season',
    description: 'A lookbook in oversize tees, Tencel, raw denim and the bags that carry the day.',
  },
} satisfies LookbookSeed;

// Source: components/site/Footer.tsx, components/items/ItemStory.tsx, app/layout.tsx
export const siteSettings = {
  // Source: components/items/ItemStory.tsx:94
  stockistNote: 'Spyderbilt is sold at Planet Surf stores and planetsurfonline.com.',
  // Source: components/site/Footer.tsx:19, :53
  contactEmail: 'info@planetsurfonline.com',
  // Source: components/site/Footer.tsx:33, :38
  newsletter: {
    heading: 'New drops, first',
    line: 'One email when a new collection or lookbook lands.',
  },
  // Source: components/items/ItemStory.tsx:102-114 (mobile accordion)
  itemDefaults: {
    // Source: components/items/ItemStory.tsx:106, the fixed part of the "Material and details" template
    care: 'Wash cool, inside out, with similar colours; dry flat in the shade.',
    // Source: components/items/ItemStory.tsx:111
    delivery:
      'Spyderbilt is sold at Planet Surf stores and planetsurfonline.com, which handle delivery and collection.',
    // Source: components/items/ItemStory.tsx:113
    returns: 'Returns and warranty follow Planet Surf’s policy, in store or online.',
  },
  // Source: app/lookbook/page.tsx (the lookbook /lookbook shows)
  currentLookbook: 'street-season',
  // Source: app/layout.tsx:26-33
  defaultSeo: {
    titleTemplate: '%s — Spyderbilt',
    description:
      'Tencel tees, denim, dresses and bags for men, women and kids. Spyderbilt is sold at Planet Surf stores and planetsurfonline.com.',
  },
} satisfies SiteSettingsSeed;

// Source: app/page.tsx, components/home/*.tsx
export const homePage = {
  // Source: components/home/Hero.tsx:151-187 (MobileHero: h1 at :171, lead at :175); photo at :75 and :163
  hero: {
    headline: 'The new edit',
    lead: 'Tencel tees, denim, dresses and bags for men, women and kids.',
    image: { photo: 'baliGroup' },
  },
  // Source: components/home/Ticker.tsx:4-11
  ticker: [
    { to: 'collection', label: 'Tencel tees', slug: 'tencel' },
    { to: 'collection', label: 'Denim', slug: 'denim' },
    { to: 'collection', label: 'Dresses', slug: 'dresses' },
    { to: 'collection', label: 'Backpacks', slug: 'bags-and-accessories' },
    { to: 'shop-category', label: 'Kids', slug: 'kids' },
    // Source: components/home/Ticker.tsx:10 (href "/lookbook", the current lookbook)
    { to: 'lookbook', label: 'Lookbook', slug: 'street-season' },
  ],
  // Source: components/home/Triptych.tsx:11-15
  shopBy: ['men', 'women', 'kids'],
  // Source: components/home/NewArrivals.tsx:13-20
  newArrivals: [
    'zordam-tencel-men-tee',
    'trilogy-oversize-men-tee',
    'reclamate-tencel-ladies-tee',
    'luna-tencel-ladies-crop-tee',
    'jihan-mini-dress',
    'cordumon-men-pants-denim',
  ],
  // Source: components/home/Featured.tsx
  featuredEdit: {
    // Source: components/home/Featured.tsx:35
    title: 'The Tencel edit',
    // Source: components/home/Featured.tsx:44 (href "/collections/tencel")
    collection: 'tencel',
    // Source: components/home/Featured.tsx:8-9
    items: ['haru-tencel-men-tee', 'pilgrim-tencel-ladies-tee'],
    images: [
      // Source: components/home/Featured.tsx:23-30 (desktop; crop top -6.45% of 161.29% ≈ object-position y 11%)
      { photo: 'tencelBlack', focus: 'top' },
      // Source: components/home/Featured.tsx:16-22 (mobile)
      { photo: 'oversizeBurgundy' },
    ],
  },
  // Source: components/home/MenRail.tsx:7-13
  menPicks: [
    'sergei-tencel-men-tee',
    'chromium-oversize-men-tee',
    'bruns-men-shirt',
    'cordumon-men-pants-denim',
    'avery-tencel-men-tee',
  ],
  // Source: components/home/Women.tsx:12-13 (items), :24-30 (photo)
  womenEdit: {
    image: { photo: 'cropTee' },
    items: ['jihan-mini-dress', 'harsley-ladies-pants'],
  },
  // Source: components/home/Accessories.tsx:7-10
  accessories: [
    { title: 'Backpacks', product: 'blazze-men-backpack', image: { photo: 'backpack' } },
    { title: 'Handbags', product: 'milano-ladies-tote-bag', image: { photo: 'tote' } },
  ],
  // Source: components/home/Campaign.tsx:63 (title "Street season"), :69 and :95 (line), :74 (href "/lookbook")
  campaign: {
    lookbook: 'street-season',
    line: 'Oversize tees, raw denim and the bags that carry the day.',
  },
} satisfies HomePageSeed;

// Source: app/about/page.tsx, components/about/*.tsx
export const aboutPage = {
  // Source: components/about/AboutMotion.tsx:54 (title), :40 (photo, position "50% 62%")
  hero: {
    title: 'About Spyderbilt',
    image: { photo: 'baliGroup' },
  },
  // Source: app/about/page.tsx:28, :34
  intro: {
    statement:
      'Spyderbilt makes tees, shirts, denim, dresses, bags and accessories for men, women and kids.',
    lead: 'Sold at Planet Surf stores and planetsurfonline.com, from Bali.',
  },
  // Source: app/about/page.tsx:41-88
  philosophy: {
    // Source: app/about/page.tsx:61
    heading: 'Easy fabrics, strong graphics',
    // Source: app/about/page.tsx:66-67 (JSX text over two lines, rendered with one space at the break)
    body: 'Pieces made to be worn hard and often: soft Tencel against the skin, denim that holds its line, a bag that carries the day.',
    // Source: app/about/page.tsx:47-49 (crop top -21.82% of 181.82% ≈ object-position y 27%)
    detailImage: { photo: 'tencelBlack', focus: 'top' },
    // Source: app/about/page.tsx:56
    detailCaption: 'Print detail, Zordam Tencel Men Tee',
    // Source: app/about/page.tsx:71-85
    images: [{ photo: 'oversizeBurgundy' }, { photo: 'tote' }],
  },
  // Source: components/about/WhatWeMake.tsx:8-44
  whatWeMake: [
    {
      title: 'Tencel tees',
      line: 'Soft, cool tees in relaxed, oversize and cropped cuts.',
      collection: 'tencel',
      linkLabel: 'See tees',
    },
    {
      title: 'Shirts',
      line: 'Short and long sleeve, from koko collars to boxy fits.',
      collection: 'shirts-and-koko',
      linkLabel: 'See shirts',
    },
    {
      title: 'Denim',
      line: 'Straight and relaxed jeans, and shorts for the heat.',
      collection: 'denim',
      linkLabel: 'See denim',
    },
    {
      title: 'Dresses',
      line: 'Mini, midi and maxi, cut to move.',
      collection: 'dresses',
      linkLabel: 'See dresses',
    },
    // Source: components/about/WhatWeMake.tsx:41 (href "/shop/accessories"; its photo fan uses the
    // bags-and-accessories collection, at :42)
    {
      title: 'Bags and small goods',
      line: 'Backpacks, totes, wallets, hats and belts.',
      shopCategory: 'accessories',
      linkLabel: 'See accessories',
    },
  ],
  // Source: app/about/page.tsx:94-95
  closingImage: { photo: 'nightStreet' },
  // Source: app/about/page.tsx:11-15
  seo: {
    title: 'About',
    description:
      'Spyderbilt makes tees, shirts, denim, dresses, bags and accessories for men, women and kids, sold at Planet Surf.',
  },
} satisfies AboutPageSeed;
