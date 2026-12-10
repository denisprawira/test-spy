import Link from "next/link";
import { DragRail } from "@/components/motion/DragRail";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ItemCard } from "@/components/ui/ItemCard";
import { SectionHead } from "@/components/ui/SectionHead";
import type { Collection, Product } from "@/lib/catalog";
import { getCatalog } from "@/lib/cms/catalog";

/** "Styled with" (Figma 27:349): a look photo and the three pieces in it. */
export async function StyledWith({ product }: { product: Product }) {
  const look = (await getCatalog()).styledWith(product);
  return (
    <section className="flex flex-col gap-8 px-5 pt-16 lg:gap-12 lg:px-gutter lg:pb-32 lg:pt-0">
      <SectionHead title="Styled with" />
      <div className="flex flex-col gap-6 lg:flex-row">
        <ParallaxPhoto
          photo={look.photo}
          sizes="(min-width: 1024px) 36vw, 100vw"
          className="aspect-[520/693] w-full shrink-0 lg:w-[40.625%]"
          reveal="right"
          strength={0.06}
        />
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 lg:flex lg:flex-1 lg:gap-6">
          {look.items.map((p, i) => (
            <Reveal key={p.slug} delay={0.15 + i * 0.1} y={40} className="lg:w-[min(228px,15.83vw)]">
              <ItemCard product={p} sizes="(min-width: 1024px) 228px, 50vw" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Ink rail of more pieces from the same collection (Figma 27:357). */
export function MoreFrom({ items, collection: c }: { items: Product[]; collection: Collection }) {
  return (
    <section className="mt-16 flex flex-col gap-8 bg-ink py-16 text-paper lg:mt-0 lg:gap-10 lg:py-24" data-cursor-tone="dark">
      <div className="flex items-end gap-6 px-5 lg:px-gutter">
        <SplitText
          as="h2"
          text={`More from ${c.name}`}
          className="type-display flex-1 text-[44px] leading-[0.9] tracking-[-0.02em] lg:text-[clamp(64px,6.67vw,96px)]"
        />
        <Link href={`/collections/${c.slug}`} className="hidden shrink-0 pb-2 type-label link-draw sm:block">
          See the collection
        </Link>
      </div>
      <DragRail
        label={`More from ${c.name}`}
        barClassName="bg-paper"
        className="gap-4 scroll-pl-5 px-5 lg:gap-6 lg:scroll-pl-[80px] lg:px-gutter"
      >
        {items.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.07} y={32} className="w-[240px] shrink-0 snap-start lg:w-[300px]">
            <ItemCard product={p} tone="dark" sizes="300px" />
          </Reveal>
        ))}
      </DragRail>
    </section>
  );
}
