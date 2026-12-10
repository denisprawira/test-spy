"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";
import { SplitText } from "@/components/motion/SplitText";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import type { HomeContent } from "@/lib/cms/pages";
import { EASE_OUT_EXPO, live, useIntroReady, useReducedMotion } from "@/lib/intro";

const WORD = "SPYDERBILT";

/**
 * Hero / Poster. The photo settles from a deep zoom as the curtain lifts, the
 * wordmark rises letter by letter, then on scroll the photo sinks while each
 * letter of the wordmark drifts up at its own speed. The pointer nudges the
 * photo for a little depth.
 */
type HeroProps = { hero: HomeContent["hero"] };

export function Hero({ hero }: HeroProps) {
  return (
    <>
      <DesktopHero hero={hero} />
      <MobileHero hero={hero} />
    </>
  );
}

function DesktopHero({ hero }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const ready = useIntroReady();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const dim = useTransform(scrollYProgress, [0, 1], [0, 0.55]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });

  return (
    <section
      ref={ref}
      aria-label={`Spyderbilt, ${hero.headline}`}
      className="relative hidden h-[max(620px,47.78vw)] overflow-hidden bg-ink lg:block"
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(((e.clientX - r.left) / r.width - 0.5) * -24);
        py.set(((e.clientY - r.top) / r.height - 0.5) * -16);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <motion.div className="absolute inset-0" style={live(reduce, { y: imgY, scale: imgScale })}>
        <motion.div className="absolute -inset-6" style={live(reduce, { x: sx, y: sy })}>
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.35, filter: "brightness(0.4)" }}
            animate={ready || reduce ? { scale: 1, filter: "brightness(1)" } : undefined}
            transition={{ duration: 2.4, ease: EASE_OUT_EXPO }}
          >
            {/* Same sizes as the phone hero on purpose: both resolve to one URL, so the
                hidden copy costs nothing (next/image's dev "not full width" hint is moot) */}
            <Photo photo={hero.photo} sizes="100vw" hero />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Ink scrims, as in the frame */}
      <div className="absolute inset-x-0 top-0 h-[140px] bg-gradient-to-b from-ink/35 to-ink/0" />
      <div className="absolute inset-x-0 bottom-0 h-[75.6%] bg-gradient-to-b from-ink/0 to-ink/88" />
      <motion.div className="pointer-events-none absolute inset-0 bg-ink" style={{ opacity: dim }} />

      <div className="absolute inset-x-0 bottom-0 flex flex-col px-gutter text-paper">
        <div className="mb-[1.95vw] flex items-end gap-10">
          <SplitText
            as="p"
            trigger="intro"
            delay={0.9}
            stagger={0.035}
            text={`${hero.headline}: ${hero.lead}`}
            className="type-lead w-[440px]"
          />
          <Reveal trigger="intro" delay={1.25} y={24} className="flex gap-3">
            <ButtonLink href="/collections" variant="light">
              Explore the collection
            </ButtonLink>
            <ButtonLink href="/lookbook" variant="outline-light">
              See the lookbook
            </ButtonLink>
          </Reveal>
        </div>
        <h1
          aria-label="Spyderbilt"
          className="type-display -ml-[0.5vw] mb-[0.4vw] flex whitespace-nowrap text-[17.57vw] leading-[0.86] tracking-[-0.02em]"
        >
          {Array.from(WORD).map((ch, i) => (
            <HeroLetter key={i} ch={ch} i={i} progress={scrollYProgress} ready={ready} reduce={!!reduce} />
          ))}
        </h1>
      </div>
    </section>
  );
}

/** Per-letter speeds make the wordmark come apart gently as you scroll away. */
const speeds = [0.9, 0.55, 1.15, 0.7, 1, 0.6, 1.2, 0.8, 0.5, 1.05];

function HeroLetter({
  ch,
  i,
  progress,
  ready,
  reduce,
}: {
  ch: string;
  i: number;
  progress: MotionValue<number>;
  ready: boolean;
  reduce: boolean;
}) {
  const y = useTransform(progress, [0, 1], ["0%", `${-speeds[i] * 60}%`]);
  return (
    <span aria-hidden className="inline-block overflow-hidden pb-[0.06em] pt-[0.04em]">
      <motion.span className="inline-block" style={live(reduce, { y })}>
        <motion.span
          className="inline-block"
          initial={reduce ? false : { y: "110%", rotate: 8 }}
          animate={ready || reduce ? { y: "0%", rotate: 0 } : undefined}
          transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.25 + i * 0.055 }}
        >
          {ch}
        </motion.span>
      </motion.span>
    </span>
  );
}

/** Mobile: portrait photo slot, then the "The new edit" head on paper. */
function MobileHero({ hero }: HeroProps) {
  const ready = useIntroReady();
  const reduce = useReducedMotion();
  return (
    <section aria-label={hero.headline} className="lg:hidden">
      <div className="relative h-[340px] overflow-hidden">
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.3 }}
          animate={ready || reduce ? { scale: 1 } : undefined}
          transition={{ duration: 2, ease: EASE_OUT_EXPO }}
        >
          <Photo photo={hero.photo} sizes="100vw" hero position="50% 40%" />
        </motion.div>
      </div>
      <div className="flex flex-col gap-4 px-5 pt-5">
        <SplitText
          as="h1"
          trigger="intro"
          delay={0.3}
          text={hero.headline}
          className="type-display max-w-[300px] text-[64px] leading-[0.94] tracking-[-0.02em]"
        />
        <Reveal trigger="intro" delay={0.5} y={20}>
          <p className="type-body text-ink-2">{hero.lead}</p>
        </Reveal>
        <Reveal trigger="intro" delay={0.65} y={20} className="flex flex-col gap-4">
          <ButtonLink href="/collections" className="w-full">
            Explore the collection
          </ButtonLink>
          <ButtonLink href="/lookbook" variant="secondary" className="w-full">
            See the lookbook
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
