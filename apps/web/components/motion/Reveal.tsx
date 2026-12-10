"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";
import { EASE_OUT_EXPO, useIntroReady, useReducedMotion } from "@/lib/intro";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Distance to rise from, in px */
  y?: number;
  duration?: number;
  amount?: number;
  trigger?: "view" | "intro";
  as?: "div" | "li" | "p" | "span";
};

/** Fade-and-rise when the block enters the viewport (or when the intro lifts). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 48,
  duration = 1.1,
  amount = 0.2,
  trigger = "view",
  as = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const introReady = useIntroReady();
  const reduce = useReducedMotion();
  const go = introReady && (trigger === "intro" || inView);
  const M = motion[as];

  return (
    <M
      // @ts-expect-error -- ref type differs per tag; all are HTMLElements
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      animate={go || reduce ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </M>
  );
}

/** A rule that draws itself from left to right when it enters the viewport. */
export function DrawRule({
  className,
  delay = 0,
  trigger = "view",
}: {
  className?: string;
  delay?: number;
  trigger?: "view" | "intro";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  const introReady = useIntroReady();
  const reduce = useReducedMotion();
  const go = introReady && (trigger === "intro" || inView);
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={className}
      style={{ originX: 0 }}
      initial={reduce ? false : { scaleX: 0 }}
      animate={go || reduce ? { scaleX: 1 } : undefined}
      transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay }}
    />
  );
}
