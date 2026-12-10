import { DragRail } from "@/components/motion/DragRail";
import { Reveal } from "@/components/motion/Reveal";
import { ItemCard } from "@/components/ui/ItemCard";
import { SectionHead } from "@/components/ui/SectionHead";
import { getCatalog } from "@/lib/cms/catalog";
import { crops } from "@/lib/data";

/** The rail crops differ from the product defaults; these match the frame. */
const railCrops = [crops.zoomTop, crops.lowLeft, undefined, crops.mid, crops.zoomTop];

/** Men / Rail: a scrolling, snapping, draggable rail that bleeds off the right edge. */
export async function MenRail({ slugs }: { slugs: string[] }) {
  const items = (await getCatalog()).productsBySlugs(slugs);
  return (
    <section className="flex flex-col gap-6 pt-16 lg:gap-10 lg:pt-32">
      <div className="px-5 lg:px-gutter">
        <SectionHead title="Men" link={{ href: "/shop/men", label: "See all men" }} />
      </div>
      <DragRail label="Men’s items" className="gap-4 scroll-pl-5 pl-5 pr-5 lg:gap-6 lg:scroll-pl-[80px] lg:pl-gutter lg:pr-gutter">
        {items.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.08} y={60} className="w-[240px] shrink-0 snap-start lg:w-[min(320px,22.2vw)]">
            <ItemCard product={p} sizes="320px" crop={railCrops[i] ?? null} />
          </Reveal>
        ))}
      </DragRail>
    </section>
  );
}
