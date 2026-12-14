import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemGallery } from "@/components/items/ItemGallery";
import { ItemStory } from "@/components/items/ItemStory";
import { MoreFrom, StyledWith } from "@/components/items/StyledWith";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/site/PageShell";
import { describeProduct, type Collection } from "@/lib/catalog";
import { getCatalog, slugParams } from "@/lib/cms/catalog";

/**
 * Blocking, like the collection route: the card → gallery morph needs the
 * main photo in the same commit as the navigation. Every item is prerendered.
 */
export const instant = false;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return slugParams(products.map((p) => p.slug));
}

export async function generateMetadata({ params }: PageProps<"/items/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const p = catalog.getProduct(slug);
  if (!p) return {};
  return { title: p.name, description: describeProduct(p) };
}

export default async function ItemPage({ params }: PageProps<"/items/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const p = catalog.getProduct(slug);
  if (!p) notFound();
  const c = catalog.getCollection(p.collections[0]) as Collection;

  return (
    <PageShell>
      <Reveal trigger="intro" y={8} className="hidden lg:block">
        <nav aria-label="Breadcrumb" className="flex gap-2.5 pb-6 pl-gutter pt-7 type-caption">
          <Link href="/collections" className="link-grow">
            Collections
          </Link>
          <span aria-hidden className="text-rule-2">
            /
          </span>
          <Link href={`/collections/${c.slug}`} className="link-grow">
            {c.name}
          </Link>
          <span aria-hidden className="text-rule-2">
            /
          </span>
          <span aria-current="page" className="text-muted">
            {p.name}
          </span>
        </nav>
      </Reveal>

      <section className="flex flex-col lg:flex-row lg:items-start lg:gap-16 lg:px-gutter lg:pb-32">
        <ItemGallery product={p} />
        <ItemStory product={p} collection={c} />
      </section>

      <StyledWith product={p} />
      <MoreFrom items={catalog.moreFrom(p)} collection={c} />
      {/* Room for the fixed mobile action bar */}
      <div aria-hidden className="h-[72px] lg:hidden" />
    </PageShell>
  );
}
