"use client";

import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import type { PhotoKey } from "@/lib/data";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, live, useIntroReady, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

/**
 * About hero (Figma 27:504): the wide group photo opens like an aperture from
 * a thin slit, settling from a close crop, then the 136px title rises under it.
 * On scroll the photo sinks inside its frame.
 */
export function AboutHero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const introReady = useIntroReady();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);

  return (
    <section ref={ref} aria-label="About Spyderbilt">
      <div className="relative h-[300px] overflow-hidden border-y border-ink bg-ink lg:h-[max(360px,31.94vw)]">
        <motion.div
          className="absolute inset-0 overflow-hidden"
          initial={reduce ? false : { clipPath: "inset(49% 0% 49% 0%)" }}
          animate={introReady ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
          transition={{ duration: 1.6, ease: EASE_IN_OUT_QUART, delay: 0.1 }}
        >
          <motion.div className="absolute -inset-y-[12%] inset-x-0" style={live(reduce, { y: photoY })}>
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.35 }}
              animate={introReady ? { scale: 1 } : undefined}
              transition={{ duration: 2.4, ease: EASE_OUT_EXPO, delay: 0.1 }}
            >
              <Photo photo="baliGroup" sizes="100vw" hero position="50% 62%" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
      <div className="px-5 pb-6 pt-5 lg:px-gutter lg:pb-10 lg:pt-7">
        <SplitText
          as="h1"
          by="char"
          trigger="intro"
          tilt
          delay={0.7}
          stagger={0.035}
          duration={1.3}
          text="About Spyderbilt"
          className="type-display text-[56px] leading-[0.92] tracking-[-0.025em] lg:text-[clamp(72px,9.44vw,136px)]"
        />
      </div>
    </section>
  );
}

/** Zooms its contents out from a close crop to the full frame as it crosses the screen. */
export function ScrollZoom({
  children,
  className,
  from = 1.32,
  to = 1,
}: {
  children: ReactNode;
  className?: string;
  from?: number;
  to?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.75], [from, to]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div className="absolute inset-0" style={live(reduce, { scale })}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Wide brand photo (Figma 27:546) revealed through a row of paper blinds that
 * lift one after another, while the photo settles and drifts behind them.
 */
export function ShutterPhoto({
  photo,
  sizes,
  className,
  blinds = 7,
}: {
  photo: PhotoKey;
  sizes: string;
  className?: string;
  blinds?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const introReady = useIntroReady();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const go = introReady && inView;

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <ParallaxPhoto photo={photo} sizes={sizes} reveal="none" strength={0.1} className="absolute inset-0" />
      {!reduce && (
        <div aria-hidden className="pointer-events-none absolute inset-0 -top-px flex">
          {Array.from({ length: blinds }, (_, i) => (
            <motion.span
              key={i}
              className="-mr-px h-full flex-1 bg-paper"
              style={{ originY: 0 }}
              initial={{ scaleY: 1 }}
              animate={go ? { scaleY: 0 } : undefined}
              transition={{ duration: 1.2, ease: EASE_IN_OUT_QUART, delay: 0.1 + i * 0.07 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
