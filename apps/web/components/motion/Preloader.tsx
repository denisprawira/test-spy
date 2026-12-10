"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, setIntroReady, useReducedMotion } from "@/lib/intro";

const WORD = "SPYDERBILT";
export const INTRO_KEY = "spy-intro";

/**
 * First-visit curtain: the wordmark rises letter by letter over ink while a
 * counter runs to 100, then the curtain lifts and hands off to the hero.
 * Skipped for the rest of the session (and for reduced motion); an inline
 * script in the layout hides it before paint on repeat loads.
 */
// Read once per page load: writing the key mid-intro must not cut the curtain short.
let seenAtLoad: boolean | null = null;

function introSeen() {
  if (seenAtLoad === null) {
    try {
      seenAtLoad = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seenAtLoad = false;
    }
  }
  return seenAtLoad;
}

const noSubscribe = () => () => {};

export function Preloader() {
  const reduce = useReducedMotion();
  const seen = useSyncExternalStore(noSubscribe, introSeen, () => false);
  const skip = seen || reduce;
  const [phase, setPhase] = useState<"count" | "exit" | "done">("count");
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const bar = useTransform(progress, [0, 100], [0, 1]);

  useEffect(() => {
    if (skip) {
      setIntroReady();
      return;
    }
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const controls = animate(progress, 100, {
      duration: 2.1,
      ease: [0.65, 0, 0.35, 1],
      onComplete: () => {
        setPhase("exit");
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
        // Let the curtain start lifting before the hero choreography begins.
        window.setTimeout(() => {
          root.style.overflow = "";
          setIntroReady();
        }, 450);
        window.setTimeout(() => setPhase("done"), 1400);
      },
    });
    return () => {
      controls.stop();
      root.style.overflow = "";
    };
  }, [progress, skip]);

  if (phase === "done" || skip) return null;

  return (
    <motion.div
      data-preloader
      aria-hidden
      className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-ink px-gutter pb-8 pt-10 text-paper"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={phase === "exit" ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
      transition={{ duration: 1.1, ease: EASE_IN_OUT_QUART }}
    >
      <div className="flex items-start justify-between type-caption text-paper/70">
        <span>Spyderbilt, Bali</span>
        <span>Street season</span>
      </div>

      <motion.div
        className="type-display flex justify-center overflow-hidden text-[17.2vw] leading-[0.86]"
        animate={phase === "exit" ? { y: "-30%", opacity: 0 } : undefined}
        transition={{ duration: 0.9, ease: EASE_IN_OUT_QUART }}
      >
        {Array.from(WORD).map((ch, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.1em] pt-[0.04em]">
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.06 }}
            >
              {ch}
            </motion.span>
          </span>
        ))}
      </motion.div>

      <div className="flex items-end justify-between gap-8">
        <p className="type-lead max-w-[22ch] text-paper/80">Tencel tees, denim, dresses and bags.</p>
        <motion.span className="type-display text-[clamp(56px,8vw,120px)] leading-[0.86] tabular-nums">
          {counter}
        </motion.span>
      </div>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1 origin-left bg-accent"
        style={{ scaleX: bar }}
      />
    </motion.div>
  );
}
