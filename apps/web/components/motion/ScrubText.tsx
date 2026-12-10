"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { Fragment, useRef, type ElementType, type ReactNode } from "react";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Opacity of a word before the scroll reaches it */
  ghost?: number;
};

/**
 * Text that is read in by the scroll: each word brightens from a ghost to full
 * ink (or paper) in order as the line passes up through the screen.
 */
export function ScrubText({ text, as: Tag = "p", className, ghost = 0.14 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.5"] });
  const words = text.split(" ");

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <Word
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
            ghost={ghost}
            still={!!reduce}
          >
            {w}
          </Word>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}

function Word({
  progress,
  range,
  ghost,
  still,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  ghost: number;
  still: boolean;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, range, [ghost, 1]);
  const y = useTransform(progress, range, ["0.12em", "0em"]);
  return (
    <motion.span aria-hidden className="inline-block" style={live(still, { opacity, y })}>
      {children}
    </motion.span>
  );
}
