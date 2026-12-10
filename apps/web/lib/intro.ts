"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny store that tells hero animations when the first-visit preloader has
 * lifted, so the page choreography starts on cue instead of under the curtain.
 */
let ready = false;
const listeners = new Set<() => void>();

export function setIntroReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useIntroReady() {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
}

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/**
 * Hydration-safe reduced-motion flag. motion's own hook reads the media query
 * during hydration, so a reduced-motion visitor's first client render differs
 * from the server HTML and React leaves the server's styles in place. This one
 * hydrates as `false`, then switches in a normal re-render.
 */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

const RESTING: Record<string, string | number> = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  opacity: 1,
  clipPath: "none",
  "--drift": "0px",
};

/**
 * Style for scroll- or pointer-linked motion values. With reduced motion it
 * returns each property's resting value instead: motion leaves a detached
 * value's last frame in the DOM, so `undefined` would freeze it mid-effect.
 */
export function live<T extends object>(reduce: boolean, style: T): T {
  if (!reduce) return style;
  return Object.fromEntries(
    Object.keys(style).map((k) => [k, k in RESTING ? RESTING[k] : (style as Record<string, unknown>)[k]]),
  ) as T;
}
