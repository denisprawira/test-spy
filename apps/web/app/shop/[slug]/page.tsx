import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionsBand } from "@/components/home/CollectionsBand";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { PageShell } from "@/components/site/PageShell";
import { ItemCard } from "@/components/ui/ItemCard";
import { PageHead } from "@/components/ui/PageHead";
import { getCatalog, slugParams } from "@/lib/cms/catalog";

/** Blocking like the other catalogue routes, so card → item morphs land in one commit. */
export const instant = false;

export async function generateStaticParams() {
  const { shopCategories } = await getCatalog();
  return slugParams(shopCategories.map((c) => c.slug));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const c = catalog.getShopCategory(slug);
  if (!c) return {};
  return { title: c.name, description: c.line };
}

/**
 * Men / Women / Kids / Accessories. The Figma file has no frame for these, so
 * the page composes its patterns: the Collections head, a poster band and the
 * 4-across card grid from the collection page.
 */
export default async function ShopPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const c = catalog.getShopCategory(slug);
  if (!c) notFound();
  const items = catalog.productsForCategory(c);

  return (
    <PageShell>
      <PageHead title={c.name} lead={c.line}>
        <p className="type-caption text-muted">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </PageHead>
      <ParallaxPhoto
        photo={c.photo}
        sizes="100vw"
        hero
        trigger="intro"
        reveal="up"
        strength={0.14}
        position="50% 30%"
        className="mx-5 h-[300px] lg:mx-gutter lg:h-[clamp(360px,36vw,560px)]"
      />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 px-5 pb-16 pt-10 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:px-gutter lg:pb-32 lg:pt-16">
        {items.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={(i % 4) * 0.08} y={48}>
            <ItemCard product={p} sizes="(min-width: 1024px) 21vw, 50vw" />
          </Reveal>
        ))}
      </ul>
      <CollectionsBand />
    </PageShell>
  );
}
