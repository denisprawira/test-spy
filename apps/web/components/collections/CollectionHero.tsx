"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import type { Collection } from "@/lib/catalog";
import { EASE_OUT_EXPO, live, useIntroReady, useReducedMotion } from "@/lib/intro";

/** Display glyphs average ~0.56em wide: fit the name into ~88vw, capped at 300/1440. */
export function titleSize(name: string, cap = 20.83, span = 88) {
  return `${Math.min(cap, span / (name.length * 0.56)).toFixed(2)}vw`;
}

/**
 * Collection poster (Figma 27:250): the photo arrives as the morph target of
 * the tile that was clicked, then sinks and swells as you scroll while the
 * 300px title lifts away faster than the page.
 */
export function CollectionHero({ collection: c }: { collection: Collection }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const introReady = useIntroReady();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-55%"]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.55]);

  return (
    <section ref={ref} aria-label={`${c.name} collection`} className="relative hidden h-[max(560px,44.44vw)] overflow-hidden bg-ink lg:block">
      {/* Static morph name: armMorph() clears it before another photo claims the name */}
      <div data-morph className="absolute inset-0 [view-transition-class:morph] [view-transition-name:item-photo]">
        <motion.div className="absolute inset-0" style={live(reduce, { y: photoY, scale: photoScale })}>
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.14 }}
            animate={introReady ? { scale: 1 } : undefined}
            transition={{ duration: 2.4, ease: EASE_OUT_EXPO }}
          >
            <Photo photo={c.photo} sizes="100vw" hero position={c.heroPosition} />
          </motion.div>
        </motion.div>
      </div>
      <motion.div aria-hidden className="absolute inset-0 bg-ink" style={{ opacity: reduce ? 0 : dim }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[65.6%] bg-linear-to-b from-ink/0 to-ink/82" />
      {/* Keeps the paper breadcrumb legible over light studio walls */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink/40 to-ink/0" />

      <motion.nav
        aria-label="Breadcrumb"
        className="absolute left-[clamp(16px,5.556vw,80px)] top-8 flex gap-2.5 type-caption text-paper"
        initial={reduce ? false : { opacity: 0, y: -8 }}
        animate={introReady ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.5 }}
      >
        <Link href="/collections" className="link-grow">
          Collections
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{c.name}</span>
      </motion.nav>

      {/* 300px at 1440 for short names; longer names shrink to fit one line.
          The baseline bleeds 0.027em past the bottom edge, as in the frame. */}
      <motion.div
        className="absolute bottom-0 left-[5vw]"
        style={{ fontSize: titleSize(c.name), marginBottom: "-0.027em", y: reduce ? "0%" : titleY }}
      >
        <SplitText
          as="h1"
          by="char"
          trigger="intro"
          delay={0.25}
          stagger={0.045}
          duration={1.3}
          text={c.name}
          className="type-display whitespace-nowrap leading-[0.88] tracking-[-0.02em] text-paper"
        />
      </motion.div>
    </section>
  );
}
