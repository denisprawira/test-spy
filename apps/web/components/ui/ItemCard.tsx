"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/ui/Photo";
import type { Product } from "@/lib/catalog";
import { armMorph } from "@/lib/morph";
import { cn } from "@/lib/cn";

type Props = {
  product: Product;
  sizes: string;
  className?: string;
  /** "dark" for cards sitting on the ink band */
  tone?: "light" | "dark";
  /** Show the colourways line even if the product doesn't by default */
  showColours?: boolean;
  /** Override the product's crop for this slot */
  crop?: Product["crop"] | null;
};

/**
 * Brand item card: 3:4 photograph, name, category and colourways. No price, no
 * sale tag, no wishlist. Hover lifts a "View item" bar; focus is a 3px accent
 * ring. Clicking hands the photo to the item page as a shared-element morph.
 */
export function ItemCard({ product, sizes, className, tone = "light", showColours, crop }: Props) {
  const photoRef = useRef<HTMLDivElement>(null);
  const colours = showColours ?? product.showColours;
  const dark = tone === "dark";

  return (
    <Link
      href={`/items/${product.slug}`}
      onClick={() => armMorph(photoRef.current)}
      transitionTypes={["nav-forward"]}
      className={cn("group flex flex-col gap-[14px] outline-none", className)}
    >
      <div
        ref={photoRef}
        data-morph
        data-cursor="View"
        className={cn(
          "relative aspect-[3/4] w-full overflow-hidden",
          dark ? "" : "border border-ink",
          "group-focus-visible:outline group-focus-visible:outline-[3px] group-focus-visible:outline-offset-2 group-focus-visible:outline-accent",
        )}
      >
        <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.07]">
          <Photo photo={product.photo} crop={crop === null ? undefined : (crop ?? product.crop)} sizes={sizes} />
        </div>
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 flex h-11 translate-y-full items-center justify-between px-4 type-label transition-transform duration-500 ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0",
            dark ? "bg-paper text-ink" : "bg-ink text-paper",
          )}
        >
          <span>View item</span>
          <Arrow />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <p className={cn("type-card", dark ? "text-paper" : "text-ink")}>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-out-expo group-hover:bg-[length:100%_2px]">
            {product.name}
          </span>
        </p>
        <p className={cn("type-caption", dark ? "text-paper/70" : "text-muted")}>{product.meta}</p>
        {colours && (
          <p className={cn("type-caption", dark ? "text-paper/70" : "text-muted")}>
            {product.colourways.join(", ")}
          </p>
        )}
      </div>
    </Link>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      width="18"
      height="12"
      viewBox="0 0 18 12"
      fill="none"
      className={cn("transition-transform duration-500 ease-out-expo group-hover:translate-x-1", className)}
    >
      <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
