"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { useRef } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ItemCard } from "@/components/ui/ItemCard";
import { useCatalog } from "@/components/site/CatalogProvider";
import type { HomeContent } from "@/lib/cms/pages";

/** Women / asymmetric: tall photo left, the giant word drifting across on scroll. */
export function Women({ women }: { women: HomeContent["women"] }) {
  const { getShopCategory, productsBySlugs } = useCatalog();
  const items = productsBySlugs(women.items);
  // The section has no line of its own in Strapi: it repeats the Women shop category's.
  const line = getShopCategory("women")?.line;
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);

  return (
    <section ref={ref} className="hidden gap-16 px-gutter pt-32 md:flex">
      <ParallaxPhoto
        photo={women.photo}
        sizes="42vw"
        className="aspect-[600/800] w-[46.875%] max-w-[600px] shrink-0"
        reveal="up"
        strength={0.1}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-8">
        <motion.div style={live(reduce, { x })}>
          <SplitText
            as="h2"
            by="char"
            tilt
            text="Women"
            className="type-display whitespace-nowrap text-[12.78vw] leading-[0.86] tracking-[-0.02em] lg:text-[min(12.78vw,184px)]"
          />
        </motion.div>
        <Reveal delay={0.25} y={24}>
          <p className="type-lead-lg max-w-[540px]">{line}</p>
        </Reveal>
        <div className="flex gap-6">
          {items.map((p, i) => (
            <Reveal key={p.slug} delay={0.1 + i * 0.12} className="w-[min(284px,19.7vw)]">
              <ItemCard product={p} sizes="284px" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
