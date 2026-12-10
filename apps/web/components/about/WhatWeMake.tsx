import Link from "next/link";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Photo } from "@/components/ui/Photo";
import type { Catalog, Photo as PhotoData } from "@/lib/catalog";
import { getCatalog } from "@/lib/cms/catalog";
import type { CollectionSlug } from "@/lib/data";
import { cn } from "@/lib/cn";

const rows: { title: string; line: string; link: string; href: string; collection: CollectionSlug }[] = [
  {
    title: "Tencel tees",
    line: "Soft, cool tees in relaxed, oversize and cropped cuts.",
    link: "See tees",
    href: "/collections/tencel",
    collection: "tencel",
  },
  {
    title: "Shirts",
    line: "Short and long sleeve, from koko collars to boxy fits.",
    link: "See shirts",
    href: "/collections/shirts-and-koko",
    collection: "shirts-and-koko",
  },
  {
    title: "Denim",
    line: "Straight and relaxed jeans, and shorts for the heat.",
    link: "See denim",
    href: "/collections/denim",
    collection: "denim",
  },
  {
    title: "Dresses",
    line: "Mini, midi and maxi, cut to move.",
    link: "See dresses",
    href: "/collections/dresses",
    collection: "dresses",
  },
  {
    title: "Bags and small goods",
    line: "Backpacks, totes, wallets, hats and belts.",
    link: "See accessories",
    href: "/shop/accessories",
    collection: "bags-and-accessories",
  },
];

/** Up to three different photos for a row's fan: the collection's own, then its pieces'. */
function fanFor(catalog: Catalog, slug: CollectionSlug): PhotoData[] {
  const c = catalog.getCollection(slug);
  const all = [c?.photo, ...catalog.productsInCollection(slug).map((p) => p.photo)].filter((p): p is PhotoData => Boolean(p));
  // Several pieces can share a photo: keep each one once.
  return all.filter((p, i) => all.findIndex((q) => q.src === p.src) === i).slice(0, 3);
}

// Fan positions: resting (hidden, gathered) → hover (spread and tilted), staggered
const fan = [
  "lg:group-hover:-translate-x-[52px] lg:group-hover:-rotate-[10deg] delay-0",
  "lg:group-hover:-translate-y-1 lg:group-hover:rotate-[2deg] delay-[50ms]",
  "lg:group-hover:translate-x-[52px] lg:group-hover:rotate-[12deg] delay-[100ms]",
];

/**
 * "What we make" (Figma 27:522). Each row is a link to its range. On hover an
 * ink band wipes up the full width of the page, the title slides in and a fan
 * of that range's photographs opens between the line and the link.
 */
export async function WhatWeMake() {
  const catalog = await getCatalog();
  return (
    <section aria-label="What we make" className="px-5 pt-20 lg:px-gutter lg:pt-32">
      <div className="relative pb-4 pt-5 lg:pt-6">
        <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
        <SplitText
          as="h2"
          text="What we make"
          className="type-display text-[40px] leading-[0.98] tracking-[-0.015em] lg:text-[clamp(48px,5vw,72px)]"
        />
      </div>
      <ul>
        {rows.map((r, i) => (
          <li key={r.title} className="group relative">
            {/* Full-bleed ink band: reaches past the gutters to the page edges */}
            <span
              aria-hidden
              className="absolute inset-y-0 -left-5 -right-5 origin-bottom scale-y-0 bg-ink transition-transform duration-[650ms] ease-out-expo lg:-left-[clamp(16px,5.556vw,80px)] lg:-right-[clamp(16px,5.556vw,80px)] lg:group-hover:scale-y-100 lg:group-has-focus-visible:scale-y-100"
            />
            <DrawRule className="absolute inset-x-0 bottom-0 h-px bg-rule" delay={0.1 + i * 0.08} />
            <Reveal y={24} delay={i * 0.06}>
              <Link
                href={r.href}
                className="relative flex flex-col gap-2 py-5 outline-none transition-colors duration-500 lg:flex-row lg:items-center lg:gap-12 lg:py-[26px] lg:group-hover:text-paper lg:group-has-focus-visible:text-paper"
              >
                <span className="type-display text-[32px] leading-none tracking-[-0.012em] transition-transform duration-700 ease-out-expo lg:w-[min(440px,30.56vw)] lg:shrink-0 lg:text-[clamp(32px,3.06vw,44px)] lg:group-hover:translate-x-4">
                  {r.title}
                </span>
                <span className="type-body text-ink-2 transition-colors duration-500 lg:flex-1 lg:group-hover:text-paper/75">
                  {r.line}
                </span>
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-[200px] top-1/2 hidden h-20 w-[60px] -translate-y-1/2 lg:block"
                >
                  {fanFor(catalog, r.collection).map((photo, j) => (
                    <span
                      key={photo.src}
                      className={cn(
                        "absolute inset-0 scale-50 overflow-hidden border border-paper opacity-0 transition-[transform,opacity] duration-700 ease-out-expo lg:group-hover:scale-100 lg:group-hover:opacity-100",
                        fan[j],
                      )}
                    >
                      <Photo photo={photo} sizes="60px" />
                    </span>
                  ))}
                </span>
                <span className="type-label link-draw w-fit whitespace-nowrap">{r.link}</span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
