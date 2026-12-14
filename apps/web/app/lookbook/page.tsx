import type { Metadata } from "next";
import { LookbookCover, LookbookLead } from "@/components/lookbook/LookbookCover";
import { FullBleed, PairSpread, PaperRise, Statement, ThreeUp } from "@/components/lookbook/Spreads";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { PageShell } from "@/components/site/PageShell";
import { ItemCard } from "@/components/ui/ItemCard";
import { getCatalog } from "@/lib/cms/catalog";
import { crops, type Crop } from "@/lib/data";

export const metadata: Metadata = {
  title: "Lookbook: Street season",
  description: "A lookbook in oversize tees, Tencel, raw denim and the bags that carry the day.",
};

/** Every item seen in the lookbook, with the crop each card uses in the frame. */
const pieces: { slug: string; crop: Crop | null }[] = [
  { slug: "jihan-mini-dress", crop: null },
  { slug: "luna-tencel-ladies-crop-tee", crop: crops.mid },
  { slug: "harsley-ladies-pants", crop: null },
  { slug: "trilogy-oversize-men-tee", crop: crops.mid },
  { slug: "cordumon-men-pants-denim", crop: null },
  { slug: "blazze-men-backpack", crop: crops.mid },
  { slug: "milano-ladies-tote-bag", crop: null },
  { slug: "devinic-tencel-kids-tee", crop: crops.mid },
];

/** Lookbook — Street season (Figma 27:453 desktop, 27:1954 mobile). */
export default async function LookbookPage() {
  const { getProduct } = await getCatalog();
  return (
    <PageShell>
      <div className="bg-ink pb-20 text-paper lg:pb-32">
        <LookbookCover />
        <LookbookLead />
        <PairSpread />
        <FullBleed />
        <ThreeUp />
        <Statement />
      </div>

      <PaperRise className="flex flex-col gap-8 bg-paper px-5 pb-16 pt-14 lg:gap-10 lg:px-gutter lg:pb-28 lg:pt-24">
        <div className="relative flex flex-col gap-3 pt-5 lg:flex-row lg:items-end lg:gap-6 lg:pt-6">
          <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
          <SplitText
            as="h2"
            text="The pieces"
            className="type-display flex-1 text-[48px] leading-[0.9] lg:text-[clamp(64px,6.67vw,96px)] lg:leading-[0.86]"
          />
          <Reveal delay={0.3} y={12}>
            <p className="type-label text-muted">Every item seen in this lookbook</p>
          </Reveal>
        </div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-10">
          {pieces.map(({ slug, crop }, i) => {
            const p = getProduct(slug);
            // Only products Strapi has: a new, empty Strapi has none yet.
            if (!p) return null;
            return (
              <Reveal as="li" key={slug} delay={(i % 4) * 0.08} y={48}>
                <ItemCard product={p} crop={crop} showColours={false} sizes="(min-width: 1024px) 21vw, 50vw" />
              </Reveal>
            );
          })}
        </ul>
      </PaperRise>
    </PageShell>
  );
}
