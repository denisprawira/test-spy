"use client";

import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { useRef } from "react";
import { SplitText } from "@/components/motion/SplitText";
import { Arrow } from "@/components/ui/ItemCard";
import { Photo } from "@/components/ui/Photo";
import type { Collection } from "@/lib/catalog";
import { armMorph } from "@/lib/morph";
import { titleSize } from "./CollectionHero";

/**
 * Ink "Next collection" band (Figma 27:294). The photo swings up into place as
 * the band scrolls in and becomes the next page's hero through the morph.
 */
export function NextCollection({ next }: { next: Collection }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const rotate = useTransform(eased, [0, 1], [-9, 0]);
  const y = useTransform(eased, [0, 1], ["35%", "0%"]);
  const nameX = useTransform(eased, [0, 1], ["8%", "0%"]);

  return (
    <Link
      ref={ref}
      href={`/collections/${next.slug}`}
      transitionTypes={["nav-forward"]}
      onClick={() => armMorph(photoRef.current)}
      data-cursor="Next"
      data-cursor-tone="dark"
      className="group mt-16 flex items-end gap-6 overflow-hidden bg-ink px-5 py-12 text-paper outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-accent lg:mt-32 lg:gap-12 lg:px-gutter lg:py-[72px]"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex items-center gap-3 type-label">
          Next collection
          <Arrow className="group-hover:translate-x-2" />
        </span>
        <motion.div style={live(reduce, { x: nameX })}>
          <div className="text-[clamp(56px,14vw,72px)] lg:text-[length:var(--next-size)]" style={{ ["--next-size" as string]: titleSize(next.name, 12.5, 62) }}>
            <SplitText
              as="p"
              by="char"
              text={next.name}
              stagger={0.03}
              className="type-display leading-[0.88] tracking-[-0.02em] transition-[letter-spacing] duration-700 ease-out-expo group-hover:tracking-[0.005em] lg:whitespace-nowrap"
            />
          </div>
        </motion.div>
      </div>
      <motion.div
        className="relative aspect-[3/4] w-[96px] shrink-0 origin-bottom-left sm:w-[160px] lg:w-[min(300px,20.83vw)]"
        style={live(reduce, { rotate, y })}
      >
        <div ref={photoRef} data-morph className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110">
            <Photo photo={next.photo} crop={next.crop} sizes="(min-width: 1024px) 300px, 160px" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
