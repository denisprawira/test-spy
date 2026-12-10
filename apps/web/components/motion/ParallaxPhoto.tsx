"use client";

import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";
import type { Crop, PhotoRef } from "@/lib/data";
import { EASE_IN_OUT_QUART, useIntroReady, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

type Props = {
  /** A key of the local photo library, or a photo from Strapi */
  photo: PhotoRef;
  crop?: Crop;
  sizes: string;
  hero?: boolean;
  className?: string;
  /** How far the image drifts against the scroll, as a fraction of the frame */
  strength?: number;
  /** Curtain reveal direction when the frame first enters view */
  reveal?: "up" | "down" | "left" | "right" | "none";
  revealDelay?: number;
  trigger?: "view" | "intro";
  position?: string;
  children?: ReactNode;
};

const clips = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 0% 0% 100%)",
  right: "inset(0% 100% 0% 0%)",
  none: "inset(0% 0% 0% 0%)",
} as const;

/**
 * Photo frame with three layers of motion:
 * 1. a curtain (clip-path) wipe the first time it enters view,
 * 2. a settle from 1.25× to the parallax scale during the wipe,
 * 3. scroll-linked drift while it crosses the viewport.
 */
export function ParallaxPhoto({
  photo,
  crop,
  sizes,
  hero,
  className,
  strength = 0.12,
  reveal = "up",
  revealDelay = 0,
  trigger = "view",
  position,
  children,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const introReady = useIntroReady();
  const go = introReady && (trigger === "intro" || inView);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-strength * 100}%`, `${strength * 100}%`]);
  const scale = 1 + strength * 2;

  // The observed frame is never clipped itself: Chrome reports a target hidden by its
  // own clip-path as 0% visible, which would stop the curtain from ever opening.
  return (
    <div
      ref={ref}
      className={cn(!/\b(absolute|fixed|sticky)\b/.test(className ?? "") && "relative", "overflow-hidden", className)}
    >
      <motion.div
        className="absolute inset-0 overflow-hidden"
        initial={reduce || reveal === "none" ? false : { clipPath: clips[reveal] }}
        animate={go || reduce ? { clipPath: clips.none } : undefined}
        transition={{ duration: 1.5, ease: EASE_IN_OUT_QUART, delay: revealDelay }}
      >
        <Drift y={reduce ? "0%" : y} scale={scale} go={go || !!reduce} delay={revealDelay}>
          <Photo photo={photo} crop={crop} sizes={sizes} hero={hero} position={position} />
        </Drift>
      </motion.div>
      {children}
    </div>
  );
}

function Drift({
  y,
  scale,
  go,
  delay,
  children,
}: {
  y: MotionValue<string> | string;
  scale: number;
  go: boolean;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div className="absolute inset-0" style={{ y }}>
      <motion.div
        className="absolute inset-0"
        initial={{ scale: scale * 1.25 }}
        animate={go ? { scale } : undefined}
        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
