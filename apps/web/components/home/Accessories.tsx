import Link from "next/link";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { SplitText } from "@/components/motion/SplitText";
import { SectionHead } from "@/components/ui/SectionHead";
import type { HomeContent } from "@/lib/cms/pages";

/** Accessories / pair: two tall street tiles with the category set on the scrim. */
export function Accessories({ tiles }: { tiles: HomeContent["accessories"] }) {
  return (
    <section className="hidden flex-col gap-10 px-gutter pt-32 md:flex">
      <SectionHead
        title="Accessories"
        link={{ href: "/collections/bags-and-accessories", label: "See bags, wallets, hats and belts" }}
      />
      <div className="flex gap-6">
        {tiles.map((t, i) => (
          <Link
            key={t.title}
            href={t.href}
            data-cursor="View"
            className="group relative h-[max(520px,52.78vw)] min-w-0 flex-1 overflow-hidden"
          >
            <ParallaxPhoto
              photo={t.photo}
              sizes="50vw"
              className="absolute inset-0 transition-transform duration-[1.6s] ease-out-expo group-hover:scale-[1.04]"
              reveal={i === 0 ? "right" : "left"}
              revealDelay={i * 0.15}
              strength={0.1}
            />
            <div className="absolute inset-x-0 bottom-0 h-[39.5%] bg-gradient-to-b from-ink/0 to-ink/75" />
            <div className="absolute bottom-6 left-8 flex flex-col gap-5 text-paper">
              <SplitText
                as="h3"
                by="char"
                text={t.title}
                delay={0.2 + i * 0.15}
                className="type-display whitespace-nowrap text-[6.11vw] leading-[0.86] tracking-[-0.02em] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2"
              />
              <p className="type-label">{t.caption}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
