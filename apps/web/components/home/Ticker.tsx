import Link from "next/link";
import { Marquee } from "@/components/motion/Marquee";
import type { HomeContent } from "@/lib/cms/pages";

/** Ticker / categories: an ink band of collection names that runs with the scroll. */
export function Ticker({ items }: { items: HomeContent["ticker"] }) {
  return (
    <section aria-label="Categories" className="hidden bg-ink py-[22px] md:block">
      <Marquee speed={-3}>
        {items.map((item) => (
          <span key={item.label} className="flex items-center">
            <Link
              href={item.href}
              className="type-display pl-9 text-[clamp(36px,3.89vw,56px)] leading-[0.86] tracking-[-0.02em] text-paper transition-colors duration-300 hover:text-accent"
            >
              {item.label}
            </Link>
            <span aria-hidden className="type-display pl-9 text-[clamp(36px,3.89vw,56px)] leading-[0.86] text-accent">
              /
            </span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}
