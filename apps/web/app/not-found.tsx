import type { Metadata } from "next";
import { CollectionsBand } from "@/components/home/CollectionsBand";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { PageShell } from "@/components/site/PageShell";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found" };

/** Unknown routes and unknown collection, item or shop slugs (notFound()). */
export default function NotFound() {
  return (
    <PageShell>
      <section className="flex flex-col gap-6 px-5 pb-20 pt-10 lg:gap-8 lg:px-gutter lg:pb-32 lg:pt-16">
        <SplitText
          as="h1"
          by="char"
          trigger="intro"
          tilt
          stagger={0.05}
          duration={1.3}
          text="Not here"
          className="type-display text-[72px] leading-[0.88] tracking-[-0.02em] lg:text-[clamp(120px,16.67vw,240px)]"
        />
        <Reveal trigger="intro" delay={0.4} y={16}>
          <p className="type-lead max-w-[560px] text-ink-2">
            That page has moved or never existed. The whole range is still here.
          </p>
        </Reveal>
        <Reveal trigger="intro" delay={0.55} y={16} className="flex flex-wrap gap-3">
          <ButtonLink href="/collections">Explore the collection</ButtonLink>
          <ButtonLink href="/search" variant="secondary">
            Search items
          </ButtonLink>
        </Reveal>
      </section>
      <CollectionsBand />
    </PageShell>
  );
}
