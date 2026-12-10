"use client";

import Link from "next/link";
import { useRef } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { SplitText } from "@/components/motion/SplitText";
import { Arrow } from "@/components/ui/ItemCard";
import { useCatalog } from "@/components/site/CatalogProvider";
import type { Collection } from "@/lib/catalog";
import { armMorph } from "@/lib/morph";
import { cn } from "@/lib/cn";

/** Figma 27:208: row 1 is two 820px tiles, row 2 three 560px, row 3 two 700px. */
export type TileScale = "xl" | "md" | "lg";

const frame: Record<TileScale, string> = {
  xl: "lg:h-[max(620px,56.94vw)]",
  md: "lg:h-[max(440px,38.89vw)]",
  lg: "lg:h-[max(520px,48.61vw)]",
};

const title: Record<TileScale, string> = {
  xl: "lg:text-[clamp(84px,8.33vw,140px)]",
  md: "lg:text-[clamp(44px,4.17vw,72px)]",
  lg: "lg:text-[clamp(60px,5.83vw,100px)]",
};

type Props = {
  collection: Collection;
  scale: TileScale;
  sizes: string;
  /** Stagger for the curtain reveal within a row */
  index?: number;
  /** Above the fold: load the photo eagerly */
  priority?: boolean;
  className?: string;
};

/**
 * Poster tile for one collection. The photo curtain-wipes in, drifts on
 * scroll and swells on hover; clicking hands the photo to the collection
 * hero as a shared-element morph.
 */
export function CollectionTile({ collection: c, scale, sizes, index = 0, priority, className }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const count = useCatalog().productsInCollection(c.slug).length;

  return (
    <Link
      href={`/collections/${c.slug}`}
      transitionTypes={["nav-forward"]}
      onClick={() => armMorph(frameRef.current)}
      data-cursor="Explore"
      className={cn(
        "group relative block h-[440px] min-w-0 overflow-hidden bg-ink outline-none sm:h-[520px]",
        "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent",
        frame[scale],
        className,
      )}
    >
      <div ref={frameRef} data-morph className="absolute inset-0">
        <div className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.06]">
          <ParallaxPhoto
            photo={c.photo}
            crop={c.crop}
            sizes={sizes}
            hero={priority}
            className="absolute inset-0"
            reveal="up"
            revealDelay={index * 0.12}
            strength={0.08}
          />
        </div>
      </div>

      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-b from-ink/0 to-ink/82 transition-[height] duration-700 ease-out-expo group-hover:h-[70%]"
      />

      <span className="absolute right-5 top-5 -translate-y-3 bg-paper px-3 py-1.5 type-caption text-ink opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:right-8 lg:top-8">
        {count} {count === 1 ? "piece" : "pieces"}
      </span>

      <div className="absolute inset-x-5 bottom-6 flex flex-col gap-4 text-paper lg:inset-x-8 lg:bottom-9 lg:gap-6">
        <div className="transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
          <SplitText
            as="h2"
            by="char"
            text={c.name}
            delay={0.35 + index * 0.12}
            stagger={0.025}
            className={cn("type-display max-w-[14ch] text-[48px] leading-[0.88] tracking-[-0.02em]", title[scale])}
          />
        </div>
        <div className="flex items-center justify-between gap-4 type-label">
          <span>{c.tileLine}</span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="link-draw group-hover:[background-position:100%_100%] group-hover:[background-size:0%_1px]">
              Explore
            </span>
            <Arrow />
          </span>
        </div>
      </div>
    </Link>
  );
}
