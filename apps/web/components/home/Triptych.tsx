"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { SplitText } from "@/components/motion/SplitText";
import type { HomeContent } from "@/lib/cms/pages";
import { cn } from "@/lib/cn";

/**
 * Shop by / triptych. The hovered tile widens and the other two give way; each
 * tile unveils in turn as the row enters view.
 */
export function Triptych({ tiles }: { tiles: HomeContent["shopBy"] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section aria-label="Shop by" className="hidden h-[max(560px,52.78vw)] md:flex" onPointerLeave={() => setActive(null)}>
      {tiles.map((t, i) => (
        <motion.div
          key={t.label}
          className="relative min-w-0 overflow-hidden"
          style={{ flexBasis: 0 }}
          animate={{ flexGrow: active === null ? 1 : active === i ? 1.55 : 0.72 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          onPointerEnter={() => setActive(i)}
        >
          <Link href={t.href} className="group absolute inset-0 block" data-cursor="Explore">
            <ParallaxPhoto
              photo={t.photo}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="absolute inset-0"
              reveal="up"
              revealDelay={i * 0.12}
              strength={0.08}
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-ink/0 to-ink/80" />
            <div
              className={cn(
                "absolute inset-0 bg-ink/30 transition-opacity duration-700",
                active !== null && active !== i ? "opacity-100" : "opacity-0",
              )}
            />
            <div className="absolute bottom-[1.8vw] left-[2.2vw] flex flex-col gap-[1.6vw] text-paper">
              <SplitText
                as="h2"
                by="char"
                text={t.label}
                delay={0.25 + i * 0.12}
                className="type-display whitespace-nowrap text-[8.89vw] leading-[0.86] tracking-[-0.02em]"
              />
              <span className="type-label link-draw self-start pb-px">{t.link}</span>
            </div>
          </Link>
        </motion.div>
      ))}
    </section>
  );
}
