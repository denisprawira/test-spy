import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import type { Collection } from "@/lib/catalog";

/**
 * Story row (Figma 27:257): the statement under a 4px rule, facts table on the
 * right. Desktop only; the mobile frame opens straight on title + lead.
 */
export function CollectionStory({ collection: c }: { collection: Collection }) {
  return (
    <section className="hidden gap-16 px-gutter pb-6 pt-24 lg:flex">
      <div className="relative flex-1 pt-6">
        <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
        <SplitText
          as="p"
          text={c.story}
          stagger={0.025}
          duration={1}
          amount={0.5}
          className="type-lead-lg max-w-[820px] text-ink"
        />
      </div>
      <dl className="relative w-[320px] shrink-0 pt-6 type-label">
        <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
        {c.facts.map((f, i) => (
          <Reveal key={f.label} delay={0.2 + i * 0.08} y={14} className="flex gap-4 border-b border-rule py-3">
            <dt className="w-[70px] shrink-0 text-muted">{f.label}</dt>
            <dd className="flex-1 text-ink">{f.value}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
