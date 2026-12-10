"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Photo } from "@/components/ui/Photo";
import { SectionHead } from "@/components/ui/SectionHead";
import { useCatalog } from "@/components/site/CatalogProvider";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "@/lib/intro";
import { cn } from "@/lib/cn";

const shortMeta: Record<string, string> = {
  "zordam-tencel-men-tee": "Men, Tencel tee",
  "trilogy-oversize-men-tee": "Men, oversize tee",
  "reclamate-tencel-ladies-tee": "Women, Tencel tee",
  "luna-tencel-ladies-crop-tee": "Women, cropped tee",
  "jihan-mini-dress": "Women, dress",
  "cordumon-men-pants-denim": "Men, denim",
};

/**
 * New arrivals / Contents. A table of contents where the hovered row floods
 * with ink and the held photo on the right swaps to that item with a wipe.
 * The frame shows row two in its hover state, so that is the resting state.
 */
export function NewArrivals({ slugs }: { slugs: string[] }) {
  const { getCollection, productsBySlugs } = useCatalog();
  const rows = productsBySlugs(slugs);
  const [active, setActive] = useState(1);
  const current = rows[Math.min(active, rows.length - 1)];
  if (!current) return null;
  const collection = getCollection(current.collections[0]);

  return (
    <section id="new-arrivals" className="flex scroll-mt-16 flex-col gap-6 px-5 pt-16 lg:gap-12 lg:px-gutter lg:pt-32">
      <SectionHead title="New arrivals" link={{ href: "/collections", label: "See all new arrivals" }} className="hidden lg:flex" />
      <SectionHead title="New arrivals" className="lg:hidden" />

      <div className="flex items-start gap-14">
        <ul className="min-w-0 flex-1">
          {rows.map((p, i) => {
            const on = i === active;
            const c = getCollection(p.collections[0]);
            return (
              <Reveal
                as="li"
                key={p.slug}
                delay={i * 0.06}
                y={24}
                // The mobile frame lists four of the six
                className={i === 3 || i === 5 ? "hidden lg:block" : undefined}
              >
                <Link
                  href={`/items/${p.slug}`}
                  transitionTypes={["nav-forward"]}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group relative flex items-center gap-6 overflow-hidden border-b border-rule py-4 lg:py-6"
                >
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 hidden origin-left bg-ink lg:block"
                    initial={false}
                    animate={{ scaleX: on ? 1 : 0 }}
                    transition={{ duration: 0.7, ease: EASE_IN_OUT_QUART }}
                  />
                  <span
                    className={cn(
                      "relative min-w-0 flex-1 type-display text-[24px] leading-none tracking-[-0.02em] transition-[color,transform] duration-500 ease-out-expo lg:text-[32px]",
                      on && "lg:translate-x-6 lg:text-paper",
                    )}
                  >
                    {p.name}
                  </span>
                  <span
                    className={cn(
                      "relative hidden w-[170px] shrink-0 type-body transition-colors duration-500 lg:block",
                      on ? "text-paper" : "text-ink-2",
                    )}
                  >
                    {shortMeta[p.slug] ?? p.meta}
                  </span>
                  <span
                    className={cn(
                      "relative shrink-0 font-display text-[15px] font-medium [font-variation-settings:'opsz'_14] transition-[color,transform] duration-500 ease-out-expo lg:text-[16px]",
                      on && "lg:-translate-x-6 lg:text-paper",
                    )}
                  >
                    <span className="hidden lg:inline">{c?.name} collection</span>
                    <span className="lg:hidden">{c?.name}</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
          <li className="pt-4 lg:hidden">
            <Link href="/collections" className="type-label link-draw">
              See all new arrivals
            </Link>
          </li>
        </ul>

        {/* Held photo: follows the hovered row */}
        <Reveal className="hidden w-[30.56vw] max-w-[440px] shrink-0 flex-col gap-3 lg:flex" delay={0.2}>
          <div className="relative aspect-[440/586] w-full overflow-hidden bg-paper-2" data-cursor="View">
            <AnimatePresence initial={false}>
              <motion.div
                key={current.slug}
                className="absolute inset-0"
                initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: EASE_IN_OUT_QUART }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
                >
                  <Photo photo={current.photo} sizes="440px" />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="relative h-[17px] overflow-hidden">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.p
                key={current.slug}
                className="type-caption text-muted"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                {current.name}, {collection?.name} collection
              </motion.p>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
