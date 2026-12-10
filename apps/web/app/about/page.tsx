import type { Metadata } from "next";
import { AboutHero, ScrollZoom, ShutterPhoto } from "@/components/about/AboutMotion";
import { WhatWeMake } from "@/components/about/WhatWeMake";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { ScrubText } from "@/components/motion/ScrubText";
import { SplitText } from "@/components/motion/SplitText";
import { PageShell } from "@/components/site/PageShell";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Spyderbilt makes tees, shirts, denim, dresses, bags and accessories for men, women and kids, sold at Planet Surf.",
};

/** About (Figma 27:502). */
export default function AboutPage() {
  return (
    <PageShell>
      <AboutHero />

      {/* Introduction / statement (27:508): read in by the scroll */}
      <section aria-label="Introduction" className="px-5 pt-14 lg:px-gutter lg:pt-24">
        <div className="relative flex flex-col gap-5 pt-6 lg:gap-8 lg:pt-8">
          <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
          <ScrubText
            text="Spyderbilt makes tees, shirts, denim, dresses, bags and accessories for men, women and kids."
            className="type-lead-lg text-ink lg:max-w-[1040px]"
            ghost={0.12}
          />
          <Reveal y={16} delay={0.1}>
            <p className="type-lead text-ink-2 lg:max-w-[720px]">
              Sold at Planet Surf stores and planetsurfonline.com, from Bali.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Philosophy / pair (27:512) */}
      <section
        aria-label="Easy fabrics, strong graphics"
        className="flex flex-col gap-10 px-5 pt-16 lg:flex-row lg:items-end lg:gap-6 lg:px-gutter lg:pt-28"
      >
        <figure className="flex flex-col gap-3 lg:w-[40.625%] lg:shrink-0">
          <ScrollZoom className="aspect-[520/680] border border-ink">
            <ParallaxPhoto
              photo="tencelBlack"
              crop={{ size: 181.82, left: -40, top: -21.82 }}
              sizes="(min-width: 1024px) 60vw, 180vw"
              reveal="up"
              strength={0.04}
              className="absolute inset-0"
            />
          </ScrollZoom>
          <figcaption className="type-caption text-muted">Print detail, Zordam Tencel Men Tee</figcaption>
        </figure>
        <div className="flex flex-col gap-6 lg:flex-1 lg:gap-10">
          <SplitText
            as="h2"
            text="Easy fabrics, strong graphics"
            className="type-display text-[40px] leading-[0.98] tracking-[-0.015em] lg:max-w-[700px] lg:text-[clamp(48px,5vw,72px)]"
          />
          <Reveal y={20} delay={0.15}>
            <p className="type-lead text-ink-2 lg:max-w-[560px]">
              Pieces made to be worn hard and often: soft Tencel against the skin, denim that holds its line, a bag
              that carries the day.
            </p>
          </Reveal>
          <div className="flex gap-3 lg:gap-6">
            <ParallaxPhoto
              photo="oversizeBurgundy"
              sizes="(min-width: 1024px) 26vw, 50vw"
              reveal="up"
              strength={0.07}
              className="h-[240px] flex-1 border border-ink lg:h-[clamp(300px,29.17vw,420px)]"
            />
            <ParallaxPhoto
              photo="tote"
              sizes="(min-width: 1024px) 26vw, 50vw"
              reveal="down"
              revealDelay={0.15}
              strength={0.07}
              className="h-[240px] flex-1 border border-ink lg:h-[clamp(300px,29.17vw,420px)]"
            />
          </div>
        </div>
      </section>

      <WhatWeMake />

      {/* Brand imagery (27:545) */}
      <section aria-label="The range" className="px-5 pt-20 lg:px-gutter lg:pt-32">
        <ShutterPhoto
          photo="nightStreet"
          sizes="(min-width: 1024px) 90vw, 100vw"
          className="h-[260px] border border-ink lg:h-[clamp(400px,41.67vw,600px)]"
        />
      </section>

      {/* CTA (27:547) */}
      <section
        aria-label="See the collection"
        className="flex flex-col gap-8 px-5 pb-20 pt-10 lg:flex-row lg:items-end lg:gap-12 lg:px-gutter lg:pb-32 lg:pt-16"
      >
        <SplitText
          as="h2"
          by="char"
          tilt
          stagger={0.03}
          text="See the collection"
          className="type-display flex-1 text-[56px] leading-[0.94] tracking-[-0.02em] lg:text-[clamp(72px,8.33vw,120px)]"
        />
        <Reveal y={16} delay={0.35} className="flex flex-wrap gap-3 lg:pb-5">
          <ButtonLink href="/collections">Explore the collection</ButtonLink>
          <ButtonLink href="/#new-arrivals" variant="secondary">
            New arrivals
          </ButtonLink>
        </Reveal>
      </section>
    </PageShell>
  );
}
