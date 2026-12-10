"use client";

import { motion, useInView } from "motion/react";
import { Fragment, useRef, type ElementType } from "react";
import { EASE_OUT_EXPO, useIntroReady, useReducedMotion } from "@/lib/intro";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Split into words (default) or characters */
  by?: "word" | "char";
  delay?: number;
  stagger?: number;
  duration?: number;
  /** "view": when scrolled into view. "intro": as soon as the preloader lifts. */
  trigger?: "view" | "intro";
  /** Fraction of the element that must be visible to trigger */
  amount?: number;
  /** Adds a slight tilt to each piece as it rises */
  tilt?: boolean;
};

/**
 * Masked text reveal: every word (or character) rises out of its own clip box.
 * The clip box is padded so tight display leading (0.86) never crops glyphs.
 */
export function SplitText({
  text,
  as: Tag = "span",
  className,
  by = "word",
  delay = 0,
  stagger,
  duration = 1.1,
  trigger = "view",
  amount = 0.35,
  tilt = false,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const introReady = useIntroReady();
  const reduce = useReducedMotion();
  const go = introReady && (trigger === "intro" || inView);
  const step = stagger ?? (by === "char" ? 0.035 : 0.07);

  const words = text.split(" ");
  let index = 0;

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, wi) => {
        const pieces = by === "char" ? Array.from(word) : [word];
        return (
          <Fragment key={wi}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            {pieces.map((piece, pi) => {
              const i = index++;
              return (
                <span
                  key={pi}
                  className="relative -mb-[0.18em] -mt-[0.06em] inline-block overflow-hidden pb-[0.18em] pt-[0.06em] align-top"
                >
                  <motion.span
                    className="inline-block will-change-transform"
                    initial={reduce ? false : { y: "115%", rotate: tilt ? 6 : 0 }}
                    animate={go || reduce ? { y: "0%", rotate: 0 } : undefined}
                    transition={{ duration, ease: EASE_OUT_EXPO, delay: delay + i * step }}
                  >
                    {piece}
                  </motion.span>
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
