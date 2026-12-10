"use client";

import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { useRef, type ReactNode } from "react";
import { ScrubText } from "@/components/motion/ScrubText";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import type { PhotoKey } from "@/lib/data";
import { cn } from "@/lib/cn";
import { LookPhoto, type LookLink } from "./LookPhoto";

const item = (label: string, slug: string): LookLink => ({ label, href: `/items/${slug}` });

/**
 * Pair spread (Figma 27:460): the tall look on the left, and on the right a
 * standfirst over a smaller look that travels against the scroll, so the two
 * columns slide past each other like pages.
 */
export function PairSpread() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Only side by side does the counter-drift read as pages sliding: applied at lg via --drift
  const rightY = useTransform(scrollYProgress, [0, 1], ["140px", "-100px"]);

  return (
    <section
      ref={ref}
      aria-label="Cut to move"
      className="flex flex-col gap-10 px-5 pt-8 lg:flex-row lg:items-end lg:gap-6 lg:px-gutter lg:pt-32"
    >
      <LookPhoto
        photo="jihanDress"
        links={[item("Jihan Mini Dress", "jihan-mini-dress")]}
        sizes="(min-width: 1024px) 52vw, 100vw"
        frameClassName="aspect-[740/987] w-full"
        className="lg:w-[57.81%] lg:shrink-0"
        reveal="up"
        strength={0.07}
      />
      <motion.div
        className="flex flex-col gap-3.5 lg:flex-1 lg:translate-y-(--drift) lg:pb-[120px]"
        style={live(reduce, { "--drift": rightY } as MotionStyle)}
      >
        <SplitText
          as="p"
          text="Cut to move, made to be worn hard and often."
          className="type-lead-lg pb-6 text-paper lg:max-w-[460px] lg:pb-0"
        />
        <LookPhoto
          photo="cropTee"
          links={[
            item("Luna Tencel Ladies Crop Tee", "luna-tencel-ladies-crop-tee"),
            item("Harsley Ladies Pants", "harsley-ladies-pants"),
          ]}
          sizes="(min-width: 1024px) 36vw, 100vw"
          frameClassName="aspect-[516/688] w-full"
          reveal="down"
          revealDelay={0.15}
          strength={0.1}
        />
      </motion.div>
    </section>
  );
}

/**
 * Full-bleed spread (Figma 27:469). It arrives as an inset window on the ink
 * and opens to the full width as it rises to the top of the screen, the photo
 * settling from a close crop while the title slides in under it.
 */
export function FullBleed() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: open } = useScroll({ target: ref, offset: ["start end", "start 0.08"] });
  const { scrollYProgress: pass } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const insetY = useTransform(open, [0, 1], [16, 0]);
  const insetX = useTransform(open, [0, 1], [12, 0]);
  const clipPath = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}%)`;
  const scale = useTransform(open, [0, 1], [1.35, 1.06]);
  const y = useTransform(pass, [0, 1], ["-6%", "6%"]);
  const titleX = useTransform(open, [0.2, 1], ["18%", "0%"]);

  return (
    <section
      ref={ref}
      aria-label="Out together"
      className="relative mt-20 h-[520px] overflow-x-clip text-paper lg:mt-32 lg:h-[max(560px,59.72vw)]"
    >
      {/* The clip lives on an inner layer: the section stays unclipped for observers */}
      <motion.div className="absolute inset-0 overflow-hidden" style={live(reduce, { clipPath })}>
        <motion.div className="absolute inset-0" style={live(reduce, { y, scale })}>
          <Photo photo="baliGroup" sizes="100vw" position="50% 40%" />
        </motion.div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[46.5%] bg-linear-to-b from-ink/0 to-ink/85" />
      </motion.div>
      <motion.div
        className="absolute bottom-6 left-5 lg:bottom-[6.5%] lg:left-[4.44vw]"
        style={live(reduce, { x: titleX })}
      >
        <SplitText
          as="h2"
          text="Out together"
          by="char"
          tilt
          amount={0.6}
          stagger={0.04}
          duration={1.3}
          className="type-display whitespace-nowrap text-[64px] leading-[0.86] lg:text-[10.42vw]"
        />
      </motion.div>
    </section>
  );
}

type Column = {
  photo: PhotoKey;
  links: LookLink[];
  /** Stagger from the frame, as top padding on desktop */
  offset: string;
  /** Scroll travel in px; columns move at different speeds for depth */
  travel: number;
  /** Mobile width and alignment */
  mobile: string;
};

const threeUp: Column[] = [
  {
    photo: "backpack",
    links: [item("Blazze Men Backpack", "blazze-men-backpack")],
    offset: "lg:pt-0",
    travel: 50,
    mobile: "w-full",
  },
  {
    photo: "tote",
    links: [item("Milano Ladies Tote Bag", "milano-ladies-tote-bag")],
    offset: "lg:pt-[120px]",
    travel: -90,
    mobile: "w-[78%] self-end",
  },
  {
    photo: "kidsJump",
    links: [{ label: "Kids and youth collection", href: "/collections/kids-and-youth" }],
    offset: "lg:pt-10",
    travel: 20,
    mobile: "w-[78%]",
  },
];

/** Three-up spread (Figma 27:472): three looks on staggered heights, each column on its own parallax layer. */
export function ThreeUp() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section
      ref={ref}
      aria-label="Bags that carry the day"
      className="flex flex-col gap-10 px-5 pt-20 lg:flex-row lg:items-start lg:gap-6 lg:px-gutter lg:pt-32"
    >
      {threeUp.map((c, i) => (
        <DepthColumn key={c.photo} progress={scrollYProgress} travel={c.travel} className={cn(c.mobile, c.offset, "lg:w-auto lg:flex-1 lg:self-auto")}>
          <LookPhoto
            photo={c.photo}
            links={c.links}
            sizes="(min-width: 1024px) 29vw, 80vw"
            frameClassName="aspect-[3/4] w-full lg:aspect-[411/533]"
            reveal="up"
            revealDelay={i * 0.14}
            strength={0.06}
          />
        </DepthColumn>
      ))}
    </section>
  );
}

function DepthColumn({
  progress,
  travel,
  className,
  children,
}: {
  progress: MotionValue<number>;
  travel: number;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], [`${travel}px`, `${-travel}px`]);
  return (
    <motion.div
      className={cn("lg:translate-y-(--drift)", className)}
      style={live(reduce, { "--drift": y } as MotionStyle)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Statement spread (Figma 27:482). The line is read in by the scroll: each
 * word lights from a ghost to full paper as it passes, next to the burgundy look.
 */
export function Statement() {
  return (
    <section
      aria-label="Loud on the street"
      className="flex flex-col gap-10 px-5 pt-24 lg:flex-row lg:items-center lg:gap-16 lg:px-gutter lg:pt-32"
    >
      <ScrubText
        text="Loud on the street. Easy at home."
        className="type-display flex-1 text-[56px] leading-[0.9] tracking-[-0.02em] text-paper lg:text-[7.78vw] lg:leading-[0.86]"
      />
      <LookPhoto
        photo="oversizeBurgundy"
        links={[
          item("Trilogy Oversize Men Tee", "trilogy-oversize-men-tee"),
          item("Cordumon denim", "cordumon-men-pants-denim"),
        ]}
        sizes="(min-width: 1024px) 34vw, 100vw"
        frameClassName="aspect-[3/4] w-full"
        className="lg:w-[min(480px,33.33vw)] lg:shrink-0"
        reveal="left"
        strength={0.06}
      />
    </section>
  );
}

/** Paper band that widens to the full page as it rises over the ink. */
export function PaperRise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const inset = useTransform(scrollYProgress, [0, 1], [4, 0]);
  const clipPath = useMotionTemplate`inset(0% ${inset}% 0% ${inset}%)`;
  return (
    <div ref={ref} className="relative">
      <motion.section className={className} style={live(reduce, { clipPath })}>
        {children}
      </motion.section>
    </div>
  );
}
