"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EASE_OUT_EXPO } from "@/lib/intro";

/**
 * A paper bubble that follows the pointer over anything marked
 * `data-cursor="Label"` (photos, cards, tiles). Fine pointers only; the native
 * cursor is hidden only while the bubble is showing.
 */
export function Cursor() {
  const enabled = useSyncExternalStore(subscribeFinePointer, hasFinePointer, () => false);
  const [label, setLabel] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 420, damping: 36, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 420, damping: 36, mass: 0.6 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      setLabel(t?.dataset.cursor ?? null);
      setDark(t?.dataset.cursorTone === "dark");
    };
    const onLeave = () => setLabel(null);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[80]"
      style={{ x: sx, y: sy }}
    >
      <AnimatePresence>
        {label && (
          <motion.div
            key="bubble"
            className={
              "absolute flex size-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full type-label " +
              (dark ? "bg-ink text-paper" : "bg-paper text-ink")
            }
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 30 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={label}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              >
                {label}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@media (pointer: fine){[data-cursor]{cursor:none}[data-cursor] a,[data-cursor] button{cursor:none}}`}</style>
    </motion.div>
  );
}

const FINE_POINTER = "(pointer: fine)";

function hasFinePointer() {
  return window.matchMedia(FINE_POINTER).matches;
}

function subscribeFinePointer(cb: () => void) {
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
