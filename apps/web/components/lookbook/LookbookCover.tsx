"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, live, useIntroReady, useReducedMotion } from "@/lib/intro";

const LEAD = "A lookbook in oversize tees, Tencel, raw denim and the bags that carry the day.";

/**
 * Lookbook cover (Figma 27:455). The night street develops out of the dark as
 * the page opens; on scroll the photo sinks and swells while the two words of
 * the 236px title drift apart and the furniture fades.
 */
export function LookbookCover() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const introReady = useIntroReady();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "32%"]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const leftX = useTransform(scrollYProgress, [0, 1], ["0%", "-14%"]);
  const rightX = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  return (
    <section
      ref={ref}
      aria-label="Street season"
      className="relative h-[600px] overflow-hidden bg-ink text-paper lg:h-[clamp(640px,62.5vw,1000px)]"
    >
      <motion.div className="absolute inset-0" style={live(reduce, { y: photoY, scale: photoScale })}>
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.24, opacity: 0.25 }}
          animate={introReady ? { scale: 1, opacity: 1 } : undefined}
          transition={{ duration: 2.8, ease: EASE_OUT_EXPO }}
        >
          <Photo photo="nightStreet" sizes="100vw" hero position="50% 30%" />
        </motion.div>
      </motion.div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[53%] bg-linear-to-b from-ink/0 to-ink/90 lg:h-[62.2%] lg:to-ink/85" />

      <motion.div
        className="absolute bottom-[25px] left-5 w-[350px] max-w-[calc(100%-40px)] lg:bottom-[13.33%] lg:left-[4.44vw] lg:w-auto lg:max-w-none"
        style={live(reduce, { y: titleY })}
      >
        <h1
          aria-label="Street season"
          className="type-display text-[80px] leading-[0.92] tracking-[-0.015em] lg:whitespace-nowrap lg:text-[16.39vw] lg:leading-[0.86] lg:tracking-[-0.02em]"
        >
          <motion.span className="inline-block" style={live(reduce, { x: leftX })}>
            <SplitText text="Street" by="char" trigger="intro" tilt delay={0.35} stagger={0.05} duration={1.4} />
          </motion.span>{" "}
          <motion.span className="inline-block" style={live(reduce, { x: rightX })}>
            <SplitText text="season" by="char" trigger="intro" tilt delay={0.6} stagger={0.05} duration={1.4} />
          </motion.span>
        </h1>
      </motion.div>

      <motion.div style={live(reduce, { opacity: fade })}>
        <motion.p
          className="type-lead absolute bottom-[3%] left-[clamp(16px,5.556vw,80px)] hidden w-[560px] lg:block"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={introReady ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 1.1 }}
        >
          {LEAD}
        </motion.p>
        <motion.p
          aria-hidden
          className="absolute bottom-[6.67%] right-[clamp(16px,5.556vw,80px)] hidden items-center gap-3 type-label lg:flex"
          initial={reduce ? false : { opacity: 0 }}
          animate={introReady ? { opacity: 1 } : undefined}
          transition={{ duration: 1, delay: 1.4 }}
        >
          Scroll for the looks
          <span className="relative block h-7 w-px overflow-hidden bg-paper/25">
            <motion.span
              className="absolute inset-0 bg-paper"
              animate={reduce ? undefined : { y: ["-100%", "100%"] }}
              transition={{ duration: 1.8, ease: EASE_IN_OUT_QUART, repeat: Infinity, repeatDelay: 0.3 }}
            />
          </span>
        </motion.p>
      </motion.div>
    </section>
  );
}

/** The cover's standfirst, which sits under the photo on small screens. */
export function LookbookLead() {
  return (
    <SplitText as="p" text={LEAD} className="type-body block px-5 pt-10 text-paper lg:hidden" stagger={0.03} />
  );
}
