/**
 * Loads page content (Strapi single types) in the shapes the page components take. Server only.
 * Products are given as slugs: components look them up in the catalogue, so a product reads the
 * same everywhere.
 */
import { cacheTag } from "next/cache";
import type { Photo } from "@/lib/catalog";
import { CMS_TAG, cmsCacheLife, requestIfPublished, toPhoto } from "./catalog";
import { cms, nestedPopulate } from "./client";
import type { components } from "./schema";

type Schemas = components["schemas"];

export type Link = { label: string; href: string };

export type HomeContent = {
  hero: { headline: string; lead: string; photo: Photo };
  /** The ink band of links under the hero */
  ticker: Link[];
  /** "Shop by" tiles */
  shopBy: { label: string; href: string; link: string; photo: Photo }[];
  newArrivals: string[];
  featured: {
    title: string;
    lead: string;
    href: string;
    linkLabel: string;
    items: string[];
    /** Desktop photo, then the phone photo */
    photos: Photo[];
  };
  menPicks: string[];
  women: { photo: Photo; items: string[] };
  accessories: { title: string; caption: string; href: string; photo: Photo }[];
  campaign: { title: string; line: string; href: string; photo: Photo };
};

/** A shared.photo field with its file. */
const PHOTO = { populate: { image: { populate: "image" } } };

const HOME_POPULATE = {
  hero: PHOTO,
  // A dynamic zone: each kind of link names the relation to load.
  ticker: {
    on: {
      "links.collection-link": { populate: "collection" },
      "links.shop-category-link": { populate: "shopCategory" },
      "links.product-link": { populate: "product" },
      "links.lookbook-link": { populate: "lookbook" },
    },
  },
  shopBy: PHOTO,
  newArrivals: true,
  featuredEdit: { populate: { collection: true, items: true, images: { populate: "image" } } },
  menPicks: true,
  womenEdit: { populate: { image: { populate: "image" }, items: true } },
  accessories: { populate: { product: true, image: { populate: "image" } } },
  campaign: { populate: { lookbook: { populate: { coverImage: { populate: "image" } } } } },
};

/**
 * The home page, or null while Strapi has none (not filled in or not published yet), so a new,
 * empty Strapi still lets the site build. Cached like the catalogue: reloaded at most once a
 * minute, or on revalidateTag(CMS_TAG).
 */
export async function getHomePage(): Promise<HomeContent | null> {
  "use cache";
  cmsCacheLife();
  cacheTag(CMS_TAG);

  const body = await requestIfPublished(
    "the home page",
    cms.GET("/home-page", { params: { query: { populate: nestedPopulate(HOME_POPULATE) } } }),
  );
  const home = body?.data;
  if (!home) return null;
  if (!home.featuredEdit?.images?.length) {
    throw new Error("The Home page's featured edit has no images in Strapi. Add at least one, then publish.");
  }

  const slugs = (items?: { slug: string }[]) => (items ?? []).map((p) => p.slug);
  const edit = home.featuredEdit;
  const featuredCollection = edit?.collection;
  const lookbook = home.campaign?.lookbook;

  return {
    hero: {
      headline: home.hero?.headline ?? "",
      lead: home.hero?.lead ?? "",
      photo: toPhoto(home.hero?.image, "The home page hero"),
    },
    ticker: (home.ticker ?? []).flatMap(toLink),
    shopBy: home.shopBy.map((c) => ({
      label: c.name,
      href: `/shop/${c.slug}`,
      link: `Explore ${c.name.toLowerCase()}`,
      photo: toPhoto(c.image, `Shop category "${c.slug}"`),
    })),
    newArrivals: slugs(home.newArrivals),
    featured: {
      title: edit?.title ?? "",
      // The featured edit has no lead of its own: use its collection's tagline.
      lead: featuredCollection?.tagline ?? "",
      href: featuredCollection ? `/collections/${featuredCollection.slug}` : "/collections",
      linkLabel: featuredCollection ? `Explore ${featuredCollection.name}` : "Explore the collections",
      items: slugs(edit?.items),
      photos: (edit?.images ?? []).map((photo, i) => toPhoto(photo, `The home page featured edit, image ${i + 1}`)),
    },
    menPicks: slugs(home.menPicks),
    women: {
      photo: toPhoto(home.womenEdit?.image, "The home page women edit"),
      items: slugs(home.womenEdit?.items),
    },
    accessories: home.accessories.map((tile) => ({
      title: tile.title ?? "",
      caption: tile.product?.name ?? "",
      href: tile.product ? `/items/${tile.product.slug}` : "/collections/bags-and-accessories",
      photo: toPhoto(tile.image, `The home page accessories tile "${tile.title ?? ""}"`),
    })),
    campaign: {
      title: lookbook?.title ?? "",
      line: home.campaign?.line ?? "",
      // The site has one lookbook page, for the current lookbook.
      href: "/lookbook",
      photo: toPhoto(lookbook?.coverImage, "The campaign's lookbook cover"),
    },
  };
}

function toLink(item: NonNullable<Schemas["HomePage"]["ticker"]>[number]): Link[] {
  const label = item.label ?? "";
  switch (item.__component) {
    case "links.collection-link":
      return item.collection ? [{ label, href: `/collections/${item.collection.slug}` }] : [];
    case "links.shop-category-link":
      return item.shopCategory ? [{ label, href: `/shop/${item.shopCategory.slug}` }] : [];
    case "links.product-link":
      return item.product ? [{ label, href: `/items/${item.product.slug}` }] : [];
    case "links.lookbook-link":
      return [{ label, href: "/lookbook" }];
    default:
      return [];
  }
}
