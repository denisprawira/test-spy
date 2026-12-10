"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/intro";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  className?: string;
  /** Progress bar colour classes */
  barClassName?: string;
  label: string;
};

/**
 * Horizontal rail that scrolls natively (trackpad, touch, keyboard, snap) and
 * can also be dragged with a mouse, with momentum. A hairline below shows how
 * far along you are.
 */
export function DragRail({ children, className, barClassName = "bg-ink", label }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const thumb = useSpring(progress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      progress.set(max > 0 ? el.scrollLeft / max : 0);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Mouse drag with momentum. Touch and pens keep native scrolling.
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    let lastX = 0;
    let lastT = 0;
    let v = 0;
    let raf = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = lastX = e.clientX;
      startLeft = el.scrollLeft;
      lastT = performance.now();
      v = 0;
      cancelAnimationFrame(raf);
      el.style.scrollSnapType = "none";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startLeft - dx;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      if (reduce) {
        el.style.scrollSnapType = "";
        return;
      }
      let vel = v * 16;
      const glide = () => {
        vel *= 0.94;
        el.scrollLeft -= vel;
        if (Math.abs(vel) > 0.4) raf = requestAnimationFrame(glide);
        else el.style.scrollSnapType = "";
      };
      raf = requestAnimationFrame(glide);
    };
    // A drag should not count as a click on the card underneath.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
      cancelAnimationFrame(raf);
    };
  }, [progress, reduce]);

  return (
    <div className="flex flex-col gap-8">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent-wheel
        className={cn(
          "no-scrollbar flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain active:cursor-grabbing [&_img]:pointer-events-none",
          className,
        )}
      >
        {children}
      </div>
      <div className="mx-5 h-px bg-current/15 lg:mx-gutter">
        <motion.div className={cn("h-px origin-left", barClassName)} style={{ scaleX: thumb }} />
      </div>
    </div>
  );
}
