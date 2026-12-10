// Seeds Strapi with the site's current content:
// - the catalogue from apps/web/lib/data.ts: photos, colours, collections, shop categories, products
//   and the stockist URL (following "Seeding from lib/data.ts" in apps/web/docs/sanity-content-model.md);
// - the page copy transcribed in pages.mts: the lookbook, site settings, home page and about page.
// It also lets the Public role read those content types (find, findOne), so the website needs no token.
//
// Run it inside the Strapi container: `pnpm seed` from the repo root (or from apps/cms in the container).
// It can run again: photos are matched by file name, colours by name and everything else by slug,
// then updated in place. A re-run therefore resets seeded entries to these values.

import { copyFile, mkdtemp, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Core } from '@strapi/strapi';
import * as pages from './pages.mts';
import type {
  AboutPageSeed,
  Focus,
  HomePageSeed,
  LookbookSeed,
  LookSeed,
  PhotoSeed,
  SeoSeed,
  SiteSettingsSeed,
  SpreadSeed,
} from './types.mts';

// Widened to the full shapes, so optional fields the content leaves out read as undefined.
const lookbook: LookbookSeed = pages.lookbook;
const siteSettings: SiteSettingsSeed = pages.siteSettings;
const homePage: HomePageSeed = pages.homePage;
const aboutPage: AboutPageSeed = pages.aboutPage;

type SiteData = typeof import('../../../web/lib/data.ts');
type PhotoKey = keyof SiteData['photos'];
type ContentTypeUID = Parameters<Core.Strapi['documents']>[0];

// apps/web: next to apps/cms on the host, mounted read-only at /web in the container.
const WEB_DIR = fileURLToPath(new URL('../../../web/', import.meta.url));
const DATA_FILE = path.join(WEB_DIR, 'lib', 'data.ts');

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

// Strapi's ESM build cannot be imported from a script, so load its CommonJS build.
const require = createRequire(import.meta.url);
const { compileStrapi, createStrapi } = require('@strapi/strapi') as typeof import('@strapi/strapi');

/** Turns the site's crop (a zoomed, shifted photo) into the closest shared.photo focus. */
const focusForCrop = (crop: { size: number; top: number } | undefined): Focus => {
  if (!crop || crop.size <= 100) return 'center';
  const shiftedDown = -crop.top / (crop.size - 100); // 0 = top of the photo in view, 1 = bottom
  return shiftedDown <= 1 / 3 ? 'top' : shiftedDown >= 2 / 3 ? 'bottom' : 'center';
};

/** Turns a CSS object-position such as "50% 24%" into the closest shared.photo focus. */
const focusForPosition = (position: string | undefined): Focus | undefined => {
  const y = position?.match(/^\S+\s+(\d+(?:\.\d+)?)%$/)?.[1];
  if (y === undefined) return undefined;
  const percent = Number(y);
  return percent <= 100 / 3 ? 'top' : percent >= 200 / 3 ? 'bottom' : 'center';
};

/** "Men, T-shirt" → "T-shirt": the card line is built from audience plus this category. */
const categoryFromMeta = (meta: string): string => meta.slice(meta.indexOf(', ') + 2);

/** What the website reads. Visitors (Strapi's Public role) may read these through the REST API, never write them. */
const PUBLIC_READ: ContentTypeUID[] = [
  'api::colour.colour',
  'api::collection.collection',
  'api::shop-category.shop-category',
  'api::product.product',
  'api::lookbook.lookbook',
  'api::site-setting.site-setting',
  'api::home-page.home-page',
  'api::about-page.about-page',
];

/**
 * Lets the Public role call `find` on PUBLIC_READ, and `findOne` on the collection types among them
 * (single types have no findOne). Keeps permissions already given. Returns how many it added.
 */
const allowPublicRead = async (strapi: Core.Strapi): Promise<number> => {
  const permissions = strapi.db.query('plugin::users-permissions.permission');
  const role = (await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' } })) as { id: number } | null;
  if (!role) throw new Error('Users & Permissions has no Public role, so the website cannot be given read access');

  let added = 0;
  for (const uid of PUBLIC_READ) {
    const actions = strapi.contentType(uid as never).kind === 'singleType' ? ['find'] : ['find', 'findOne'];
    for (const action of actions.map((name) => `${uid}.${name}`)) {
      if (await permissions.findOne({ where: { action, role: role.id } })) continue;
      await permissions.create({ data: { action, role: role.id } });
      added += 1;
    }
  }
  return added;
};

const seed = async (strapi: Core.Strapi, site: SiteData): Promise<void> => {
  const tally = new Map<string, { created: number; updated: number }>();
  const count = (label: string, created: boolean) => {
    const row = tally.get(label) ?? { created: 0, updated: 0 };
    row[created ? 'created' : 'updated'] += 1;
    tally.set(label, row);
  };

  /** Creates or updates one entry (matched by `filters`, or the single entry of a single type), then publishes it. */
  const upsert = async (
    label: string,
    uid: ContentTypeUID,
    filters: Record<string, string> | null,
    data: Record<string, unknown>,
  ): Promise<string> => {
    const documents = strapi.documents(uid);
    const existing = filters ? await documents.findFirst({ filters }) : await documents.findFirst();
    const saved = existing
      ? await documents.update({ documentId: existing.documentId, data: data as never })
      : await documents.create({ data: data as never });
    if (!saved) throw new Error(`${label}: Strapi returned nothing when saving ${JSON.stringify(filters ?? 'the entry')}`);
    if (strapi.contentType(uid as never).options?.draftAndPublish) {
      await documents.publish({ documentId: saved.documentId });
    }
    count(label, !existing);
    return saved.documentId;
  };

  // ── Photos: upload each of the site's photos once, and reuse them everywhere ──
  const fileIds = {} as Record<PhotoKey, number>;
  const workDir = await mkdtemp(path.join(tmpdir(), 'seed-'));
  try {
    for (const [key, photo] of Object.entries(site.photos) as [PhotoKey, SiteData['photos'][PhotoKey]][]) {
      const name = path.basename(photo.src);
      const existing = (await strapi.db.query('plugin::upload.file').findOne({ where: { name } })) as { id: number } | null;
      if (existing) {
        fileIds[key] = existing.id;
        count('Photos', false);
        continue;
      }
      // The upload service works on its own copy, so the read-only /web mount is never touched.
      const copy = path.join(workDir, name);
      await copyFile(path.join(WEB_DIR, 'public', photo.src), copy);
      const [uploaded] = (await strapi.plugin('upload').service('upload').upload({
        data: { fileInfo: { name, alternativeText: photo.alt } },
        files: {
          filepath: copy,
          originalFilename: name,
          mimetype: MIME_TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream',
          size: (await stat(copy)).size,
        },
      })) as { id: number }[];
      fileIds[key] = uploaded.id;
      count('Photos', true);
    }
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }

  const photo = (seed: PhotoSeed | undefined) =>
    seed ? { image: fileIds[seed.photo], alt: seed.alt ?? site.photos[seed.photo].alt, focus: seed.focus ?? 'center' } : null;
  const photos = (seeds: PhotoSeed[] | undefined) => (seeds ?? []).map(photo);
  const seo = (seed: SeoSeed | undefined) =>
    seed ? { title: seed.title ?? null, description: seed.description ?? null, image: photo(seed.image) } : null;

  // Slug → documentId lookups, filled as entries are saved. Unknown slugs in pages.mts stop the seed.
  const ids = {
    colour: new Map<string, string>(),
    collection: new Map<string, string>(),
    'shop-category': new Map<string, string>(),
    product: new Map<string, string>(),
    lookbook: new Map<string, string>(),
  };
  const idOf = (kind: keyof typeof ids, slug: string): string => {
    const documentId = ids[kind].get(slug);
    if (!documentId) throw new Error(`Unknown ${kind} "${slug}" in the seed content`);
    return documentId;
  };
  /** A to-many relation, in this order (Strapi keeps it). */
  const many = (kind: keyof typeof ids, slugs: readonly string[] | undefined) => ({
    set: (slugs ?? []).map((slug) => ({ documentId: idOf(kind, slug) })),
  });
  /** A to-one relation, or none. */
  const one = (kind: keyof typeof ids, slug: string | undefined) =>
    slug ? { set: [{ documentId: idOf(kind, slug) }] } : { set: [] };

  // ── Colours (no drafts) ──
  for (const [name, hex] of Object.entries(site.colourHex)) {
    ids.colour.set(name, await upsert('Colours', 'api::colour.colour', { name }, { name, hex: hex.toLowerCase() }));
  }

  // ── Collections, in the site's order ──
  for (const [position, collection] of site.collections.entries()) {
    const documentId = await upsert('Collections', 'api::collection.collection', { slug: collection.slug }, {
      name: collection.name,
      slug: collection.slug,
      // `tagline` replaces `line` and `tileLine`, which differ only for Shirts and koko.
      tagline: collection.line,
      story: collection.story,
      facts: collection.facts.map(({ label, value }) => ({ label, value })),
      heroImage: photo({
        photo: collection.photo,
        focus: focusForPosition(collection.heroPosition) ?? focusForCrop(collection.crop),
      }),
      lookCaption: collection.lookCaption,
      position,
    });
    ids.collection.set(collection.slug, documentId);
  }

  // ── Shop categories, in the site's order ──
  for (const [position, category] of site.shopCategories.entries()) {
    const documentId = await upsert('Shop categories', 'api::shop-category.shop-category', { slug: category.slug }, {
      name: category.name,
      slug: category.slug,
      tagline: category.line,
      image: photo({ photo: category.photo }),
      audiences: category.audiences.map((audience) => ({ audience })),
      position,
    });
    ids['shop-category'].set(category.slug, documentId);
  }

  // ── Products. `description`, `care`, `stockistUrl` and `styledWith` stay empty unless the site
  //    sets them: the front end fills them in (see the content model). ──
  for (const product of site.products) {
    const documentId = await upsert('Products', 'api::product.product', { slug: product.slug }, {
      name: product.name,
      slug: product.slug,
      audience: product.audience,
      category: categoryFromMeta(product.meta),
      type: product.type,
      fabric: product.fabric,
      colourways: many('colour', product.colourways),
      collections: many('collection', product.collections),
      mainImage: photo({ photo: product.photo, focus: focusForCrop(product.crop) }),
      description: product.description ?? null,
    });
    ids.product.set(product.slug, documentId);
  }

  // ── Lookbook ──
  const look = (seed: LookSeed) => ({
    image: photo(seed.image),
    products: many('product', seed.products),
    collections: many('collection', seed.collections),
  });
  const spread = (seed: SpreadSeed) => {
    switch (seed.section) {
      case 'look-pair':
        return { __component: 'sections.look-pair', line: seed.line ?? null, looks: seed.looks.map(look) };
      case 'chapter':
        return { __component: 'sections.chapter', title: seed.title, image: photo(seed.image) };
      case 'look-set':
        return { __component: 'sections.look-set', looks: seed.looks.map(look) };
      case 'statement':
        return { __component: 'sections.statement', text: seed.text, look: look(seed.look) };
    }
  };
  ids.lookbook.set(
    lookbook.slug,
    await upsert('Lookbooks', 'api::lookbook.lookbook', { slug: lookbook.slug }, {
      title: lookbook.title,
      slug: lookbook.slug,
      lead: lookbook.lead ?? null,
      coverImage: photo(lookbook.coverImage),
      spreads: lookbook.spreads.map(spread),
      seo: seo(lookbook.seo),
    }),
  );

  // ── Site settings ──
  await upsert('Site settings', 'api::site-setting.site-setting', null, {
    stockistUrl: site.STOCKIST_URL,
    stockistNote: siteSettings.stockistNote ?? null,
    contactEmail: siteSettings.contactEmail ?? null,
    socials: (siteSettings.socials ?? []).map(({ platform, url }) => ({ platform, url })),
    newsletter: siteSettings.newsletter ?? null,
    itemDefaults: siteSettings.itemDefaults ?? null,
    currentLookbook: one('lookbook', siteSettings.currentLookbook),
    defaultSeo: siteSettings.defaultSeo
      ? {
          titleTemplate: siteSettings.defaultSeo.titleTemplate ?? null,
          description: siteSettings.defaultSeo.description ?? null,
          image: photo(siteSettings.defaultSeo.image),
        }
      : null,
  });

  // ── Home page ──
  const tickerComponents = {
    product: ['links.product-link', 'product'],
    collection: ['links.collection-link', 'collection'],
    'shop-category': ['links.shop-category-link', 'shopCategory'],
    lookbook: ['links.lookbook-link', 'lookbook'],
  } as const;
  await upsert('Home page', 'api::home-page.home-page', null, {
    hero: homePage.hero
      ? { headline: homePage.hero.headline ?? null, lead: homePage.hero.lead ?? null, image: photo(homePage.hero.image) }
      : null,
    ticker: (homePage.ticker ?? []).map(({ to, label, slug }) => {
      const [component, field] = tickerComponents[to];
      return { __component: component, label, [field]: one(to, slug) };
    }),
    shopBy: many('shop-category', homePage.shopBy),
    newArrivals: many('product', homePage.newArrivals),
    featuredEdit: homePage.featuredEdit
      ? {
          title: homePage.featuredEdit.title ?? null,
          collection: one('collection', homePage.featuredEdit.collection),
          items: many('product', homePage.featuredEdit.items),
          images: photos(homePage.featuredEdit.images),
        }
      : null,
    menPicks: many('product', homePage.menPicks),
    womenEdit: homePage.womenEdit
      ? { image: photo(homePage.womenEdit.image), items: many('product', homePage.womenEdit.items) }
      : null,
    accessories: homePage.accessories.map((tile) => ({
      title: tile.title ?? null,
      product: one('product', tile.product),
      image: photo(tile.image),
    })),
    campaign: homePage.campaign
      ? { lookbook: one('lookbook', homePage.campaign.lookbook), line: homePage.campaign.line ?? null }
      : null,
    seo: seo(homePage.seo),
  });

  // ── About page ──
  await upsert('About page', 'api::about-page.about-page', null, {
    hero: aboutPage.hero ? { title: aboutPage.hero.title ?? null, image: photo(aboutPage.hero.image) } : null,
    intro: aboutPage.intro ? { statement: aboutPage.intro.statement ?? null, lead: aboutPage.intro.lead ?? null } : null,
    philosophy: aboutPage.philosophy
      ? {
          heading: aboutPage.philosophy.heading ?? null,
          body: aboutPage.philosophy.body ?? null,
          detailImage: photo(aboutPage.philosophy.detailImage),
          detailCaption: aboutPage.philosophy.detailCaption ?? null,
          images: photos(aboutPage.philosophy.images),
        }
      : null,
    whatWeMake: (aboutPage.whatWeMake ?? []).map((row) => ({
      title: row.title ?? null,
      line: row.line ?? null,
      collection: one('collection', row.collection),
      shopCategory: one('shop-category', row.shopCategory),
      linkLabel: row.linkLabel ?? null,
    })),
    closingImage: photo(aboutPage.closingImage),
    seo: seo(aboutPage.seo),
  });

  // ── Read access for the website ──
  const permissionsAdded = await allowPublicRead(strapi);

  console.log('\nSeeded:');
  for (const [label, { created, updated }] of tally) {
    console.log(`  ${label.padEnd(16)} ${created} created, ${updated} updated`);
  }
  console.log(
    `\nPublic read access: ${PUBLIC_READ.length} content types readable without a token at /api/... ` +
      `(${permissionsAdded} permissions added).`,
  );
};

/** Strapi's validation errors list each failing field; print them instead of a bare "ValidationError". */
const describe = (error: unknown): string => {
  const details = (error as { details?: { errors?: { path?: string[]; message?: string }[] } }).details;
  const fields = details?.errors?.map((e) => `  - ${(e.path ?? []).join('.')}: ${e.message}`).join('\n');
  return fields ? `${String(error)}\n${fields}` : error instanceof Error ? (error.stack ?? error.message) : String(error);
};

const main = async (): Promise<void> => {
  if (!existsSync(DATA_FILE)) {
    throw new Error(
      `Cannot find ${DATA_FILE}. The seeder reads the site's data from apps/web, which docker-compose.yml mounts at /web.`,
    );
  }
  const site = (await import(DATA_FILE)) as SiteData;

  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    await seed(app, site);
  } finally {
    await app.destroy();
  }
};

main().then(
  () => process.exit(0),
  (error: unknown) => {
    console.error(`\nSeeding stopped: ${describe(error)}`);
    process.exit(1);
  },
);
