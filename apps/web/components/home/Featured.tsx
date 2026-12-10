import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { ItemCard } from "@/components/ui/ItemCard";
import { getCatalog } from "@/lib/cms/catalog";
import type { HomeContent } from "@/lib/cms/pages";

/** Featured collection / bleed split: photo bleeds off the left edge, statement on paper-2. */
export async function Featured({ featured }: { featured: HomeContent["featured"] }) {
  const items = (await getCatalog()).productsBySlugs(featured.items);
  const [desktopPhoto, phonePhoto = desktopPhoto] = featured.photos;
  return (
    <section className="flex flex-col pt-16 lg:flex-row lg:pt-32">
      {/* Mobile frame uses the full-length oversize shot; desktop bleeds a Tencel close-up. */}
      <ParallaxPhoto
        photo={phonePhoto}
        sizes="(min-width: 1024px) 1px, 100vw"
        className="mx-5 aspect-[350/450] border border-ink lg:hidden"
        reveal="up"
        strength={0.06}
      />
      <ParallaxPhoto
        photo={desktopPhoto}
        sizes="50vw"
        className="hidden aspect-[720/900] w-1/2 self-start lg:block"
        reveal="right"
        strength={0.1}
      />
      <div className="flex flex-1 flex-col justify-between gap-12 px-5 lg:gap-0 pt-5 lg:bg-paper-2 lg:pb-16 lg:pl-16 lg:pr-gutter lg:pt-[72px]">
        <div className="flex flex-col gap-4 lg:gap-7">
          <SplitText
            as="h2"
            text={featured.title}
            className="type-display text-[40px] leading-[0.94] tracking-[-0.02em] lg:w-[560px] lg:max-w-full lg:text-[clamp(64px,7.78vw,112px)] lg:leading-[0.86]"
          />
          <Reveal delay={0.2} y={24}>
            <p className="type-lead-lg lg:w-[520px] lg:max-w-full">
              {featured.lead}
            </p>
          </Reveal>
          <Reveal delay={0.35} y={16}>
            <ButtonLink href={featured.href} className="w-full lg:w-auto">
              {featured.linkLabel}
            </ButtonLink>
          </Reveal>
        </div>
        <div className="hidden gap-4 lg:flex">
          {items.map((p, i) => (
            <Reveal key={p.slug} delay={0.1 + i * 0.12} className="w-[min(250px,17.36vw)]">
              <ItemCard product={p} sizes="250px" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
