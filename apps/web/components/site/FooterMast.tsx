"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { usePathname } from "next/navigation";
import { useRef } from "react";

const WORD = "SPYDERBILT";

/**
 * Home only: the closing ink mast. Each letter of the wordmark rises out of the
 * floor in sequence as the mast scrolls into view, scrubbed to the scroll.
 */
export function FooterMast() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <Mast />;
}

function Mast() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });

  return (
    <div ref={ref} className="hidden overflow-hidden bg-ink px-5 pb-[1.5vw] pt-[2.5vw] text-paper md:block lg:px-gutter">
      <p aria-label="Spyderbilt" className="type-display flex justify-between text-[17.57vw] leading-[0.86] lg:text-[clamp(64px,17.57vw-1.6vw,253px)]">
        {Array.from(WORD).map((ch, i) => (
          <Letter key={i} ch={ch} i={i} progress={scrollYProgress} reduce={!!reduce} />
        ))}
      </p>
    </div>
  );
}

function Letter({
  ch,
  i,
  progress,
  reduce,
}: {
  ch: string;
  i: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const start = 0.15 + i * 0.05;
  const y = useTransform(progress, [start, start + 0.4], ["105%", "0%"]);
  const rotate = useTransform(progress, [start, start + 0.4], [12, 0]);
  return (
    <span aria-hidden className="inline-block overflow-hidden pb-[0.08em]">
      <motion.span className="inline-block origin-bottom-left" style={live(reduce, { y, rotate })}>
        {ch}
      </motion.span>
    </span>
  );
}
