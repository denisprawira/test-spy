"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "motion/react";
import { useReducedMotion } from "@/lib/intro";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  /** Percent of one copy per second; negative scrolls left */
  speed?: number;
  className?: string;
  trackClassName?: string;
};

/**
 * Infinite marquee that reacts to the page: scrolling speeds it up, scrolling
 * back reverses it, and fast scrolls shear the type.
 */
export function Marquee({ children, speed = -4, className, trackClassName }: Props) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const skewX = useTransform(smooth, [-3000, 0, 3000], [10, 0, -10]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const direction = useRef(1);
  const hover = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = direction.current * speed * (delta / 1000) * hover.current;
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    move += direction.current * move * f;
    baseX.set(baseX.get() + move / 2);
  });

  return (
    <div
      className={cn("overflow-hidden", className)}
      onPointerEnter={() => (hover.current = 0.25)}
      onPointerLeave={() => (hover.current = 1)}
    >
      <motion.div className={cn("flex w-max", trackClassName)} style={{ x, skewX: reduce ? 0 : skewX }}>
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
