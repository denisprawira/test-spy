"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import { useCatalog } from "@/components/site/CatalogProvider";
import { EASE_OUT_EXPO, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

/**
 * Collections / index (green band). Hovering a row slides its name in, dims
 * the others, and floats that collection's photo under the pointer; the photo
 * leans with the pointer's speed.
 */
export function CollectionsBand() {
  const { collections } = useCatalog();
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2000, 0, 2000], [-12, 0, 12], { clamp: true });

  return (
    <section
      className="relative bg-accent px-5 pb-16 pt-12 text-accent-ink lg:px-gutter lg:pb-28 lg:pt-24"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setActive(null)}
    >
      <div className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-end lg:gap-12 lg:pb-10">
        <SplitText
          as="h2"
          by="char"
          text="Collections"
          className="type-display min-w-0 flex-1 text-[48px] leading-[0.92] tracking-[-0.02em] lg:text-[clamp(72px,8.33vw,120px)]"
        />
        <Reveal y={16} delay={0.2} className="hidden lg:block">
          <p className="type-lead w-[380px]">Every Spyderbilt item belongs to a family. Start with one.</p>
        </Reveal>
      </div>

      <ul onPointerLeave={() => setActive(null)}>
        {collections.map((c, i) => (
          <li key={c.slug} className="relative">
            <DrawRule className="absolute inset-x-0 top-0 h-px bg-accent-ink" delay={i * 0.06} />
            <Link
              href={`/collections/${c.slug}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="flex items-center gap-4 py-3 lg:gap-8 lg:py-[18px]"
            >
              <span
                className={cn(
                  "type-display min-w-0 flex-1 text-[28px] leading-[0.92] tracking-[-0.02em] transition-[transform,opacity] duration-700 ease-out-expo lg:text-[clamp(40px,4.44vw,64px)]",
                  active === i && "lg:translate-x-6",
                  active !== null && active !== i && "lg:opacity-40",
                )}
              >
                <SplitText text={c.name} delay={0.1 + i * 0.06} />
              </span>
              <span
                className={cn(
                  "hidden type-label transition-opacity duration-500 lg:inline",
                  active !== null && active !== i && "opacity-40",
                )}
              >
                {c.line}
              </span>
              <span className="type-label link-draw">Explore</span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Floating preview, desktop pointers only */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 hidden lg:block"
          style={{ x: sx, y: sy, rotate }}
        >
          <AnimatePresence>
            {active !== null && (
              <motion.div
                key="preview"
                className="absolute -left-[130px] -top-[170px] h-[340px] w-[260px] overflow-hidden"
                initial={{ clipPath: "inset(50% 50% 50% 50%)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ clipPath: "inset(50% 50% 50% 50%)" }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              >
                <AnimatePresence initial={false}>
                  <motion.div
                    key={active}
                    className="absolute inset-0"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-30%" }}
                    transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  >
                    <Photo photo={collections[active].photo} crop={collections[active].crop} sizes="260px" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
