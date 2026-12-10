"use client";

import { ReactLenis, useLenis } from "lenis/react";
import {  } from "motion/react";
import { useReducedMotion } from "@/lib/intro";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";

/** Lenis inertial scrolling on the window, off when reduced motion is set. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <ReactLenis
      root
      options={{
        lerp: reduce ? 1 : 0.095,
        smoothWheel: !reduce,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      }}
    >
      {children}
      <Suspense fallback={null}>
        <ResetOnRoute />
      </Suspense>
    </ReactLenis>
  );
}

/** Jump to the top on every route change so Lenis and the router agree. */
function ResetOnRoute() {
  const pathname = usePathname();
  const lenis = useLenis();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);
  return null;
}
