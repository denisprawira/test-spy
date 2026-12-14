import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionGrid } from "@/components/collections/CollectionGrid";
import { CollectionHero } from "@/components/collections/CollectionHero";
import { CollectionStory } from "@/components/collections/CollectionStory";
import { NextCollection } from "@/components/collections/NextCollection";
import { PageShell } from "@/components/site/PageShell";
import { getCatalog, slugParams } from "@/lib/cms/catalog";

/**
 * Block on navigation instead of streaming this page into a shared shell: the
 * tile → hero photo morph needs the hero rendered in the same commit, and a
 * Suspense fallback would leave the view transition with nothing to morph into.
 * Every slug is prerendered, so the block is just the prefetched payload.
 */
export const instant = false;

export async function generateStaticParams() {
  const { collections } = await getCatalog();
  return slugParams(collections.map((c) => c.slug));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const c = catalog.getCollection(slug);
  if (!c) return {};
  return { title: `${c.name} collection`, description: c.story };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const c = catalog.getCollection(slug);
  if (!c) notFound();

  return (
    <PageShell>
      <CollectionHero collection={c} />
      <CollectionStory collection={c} />
      <CollectionGrid collection={c} items={catalog.productsInCollection(c.slug)} />
      <NextCollection next={catalog.nextCollection(c.slug)} />
    </PageShell>
  );
}
