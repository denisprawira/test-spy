"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Button } from "@/components/ui/Button";
import { ItemCard } from "@/components/ui/ItemCard";
import { SectionHead } from "@/components/ui/SectionHead";
import type { Collection, Product } from "@/lib/catalog";
import { EASE_OUT_EXPO } from "@/lib/intro";

const MOBILE_FIRST = 6;

/**
 * Every piece in a collection.
 * Desktop (Figma 27:273): the lead look beside a 2×2 of cards, then 4 across.
 * Mobile (Figma 27:1872): title + lead, a 2-up grid and "See more items".
 */
export function CollectionGrid({ collection: c, items }: { collection: Collection; items: Product[] }) {
  const pair = items.slice(0, 4);
  const rest = items.slice(4);

  return (
    <>
      <section className="hidden flex-col gap-12 px-gutter pt-24 lg:flex">
        <SectionHead title={`Every ${c.name} piece`} aside={`${items.length} ${items.length === 1 ? "item" : "items"}`} />
        <div className="flex items-start gap-6">
          <figure className="flex w-[49.375%] shrink-0 flex-col gap-3">
            <ParallaxPhoto
              photo={c.photo}
              sizes="45vw"
              className="aspect-[632/843] w-full"
              reveal="up"
              strength={0.04}
            />
            <Reveal as="span" delay={0.3} y={10}>
              <figcaption className="type-caption text-muted">{c.lookCaption}</figcaption>
            </Reveal>
          </figure>
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-10">
            {pair.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 2) * 0.1 + Math.floor(i / 2) * 0.08} y={40}>
                <ItemCard product={p} sizes="21vw" />
              </Reveal>
            ))}
          </div>
        </div>
        {rest.length > 0 && (
          <div className="grid grid-cols-4 gap-x-6 gap-y-12">
            {rest.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 4) * 0.08} y={40}>
                <ItemCard product={p} sizes="21vw" />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <MobileGrid collection={c} items={items} />
    </>
  );
}

function MobileGrid({ collection: c, items }: { collection: Collection; items: Product[] }) {
  const [open, setOpen] = useState(false);
  const shown = open ? items : items.slice(0, MOBILE_FIRST);

  return (
    <section className="flex flex-col gap-5 px-5 pt-6 lg:hidden">
      <div className="flex flex-col gap-3">
        <SplitText as="h1" by="char" trigger="intro" text={c.name} className="type-display text-[48px] leading-[0.94] tracking-[-0.02em]" />
        <Reveal trigger="intro" delay={0.3} y={16}>
          <p className="type-body text-ink-2">{c.story}</p>
        </Reveal>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8">
        <AnimatePresence initial={false}>
          {shown.map((p, i) => (
            <motion.li
              key={p.slug}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: i >= MOBILE_FIRST ? (i - MOBILE_FIRST) * 0.06 : 0 }}
            >
              <ItemCard product={p} sizes="50vw" />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length > MOBILE_FIRST && !open && (
        <Button variant="secondary" className="mx-auto mt-4" onClick={() => setOpen(true)}>
          See more items
        </Button>
      )}
    </section>
  );
}
