"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink, ExternalButton } from "@/components/ui/Button";
import { useCatalog } from "@/components/site/CatalogProvider";
import {
  audienceLabel,
  describeProduct,
  sizesFor,
  sizesShort,
  type Collection,
  type Product,
} from "@/lib/catalog";
import { EASE_OUT_EXPO, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

type Props = { product: Product; collection: Collection };

/** Story column (Figma 27:315) with the mobile accordion variant (27:1886). */
export function ItemStory({ product: p, collection: c }: Props) {
  const [colour, setColour] = useState(p.colourways[0]);

  return (
    <>
      <DesktopStory product={p} collection={c} colour={colour} setColour={setColour} />
      <MobileStory product={p} collection={c} colour={colour} setColour={setColour} />
    </>
  );
}

type StoryProps = Props & { colour: string; setColour: (c: string) => void };

function DesktopStory({ product: p, collection: c, colour, setColour }: StoryProps) {
  const { stockistUrl } = useCatalog();
  const specs: { label: string; value: string; href?: string }[] = [
    { label: "Collection", value: c.name, href: `/collections/${c.slug}` },
    { label: "For", value: audienceLabel(p.audience) },
    { label: "Type", value: p.type },
    { label: "Fabric", value: p.fabric, href: `/search?q=${encodeURIComponent(p.fabric.toLowerCase())}` },
    { label: "Colourways", value: p.colourways.join(", ") },
    { label: "Sizes", value: sizesFor(p) },
  ];

  return (
    <div className="sticky top-24 hidden min-w-0 flex-1 flex-col gap-8 lg:flex">
      <Reveal trigger="intro" delay={0.2} y={12}>
        <Link href={`/collections/${c.slug}`} className="type-label link-draw">
          {c.name} collection
        </Link>
      </Reveal>
      <SplitText
        as="h1"
        trigger="intro"
        delay={0.3}
        stagger={0.08}
        duration={1.2}
        text={p.name}
        className="type-display max-w-[440px] text-[clamp(56px,5.56vw,80px)] leading-[0.9] tracking-[-0.02em]"
      />
      <Reveal trigger="intro" delay={0.55} y={20}>
        <p className="type-lead max-w-[440px] text-ink-2">{describeProduct(p)}</p>
      </Reveal>
      <Reveal trigger="intro" delay={0.65} y={16}>
        <Colourways product={p} colour={colour} setColour={setColour} label="Colourway" />
      </Reveal>
      <dl className="relative flex flex-col pt-5 type-label">
        <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
        {specs.map((s, i) => (
          <Reveal key={s.label} trigger="intro" delay={0.7 + i * 0.06} y={12} className="flex gap-4 border-b border-rule py-3.5">
            <dt className="w-[120px] shrink-0 text-muted">{s.label}</dt>
            <dd className="flex-1">
              {s.href ? (
                <Link href={s.href} className="link-grow">
                  {s.value}
                </Link>
              ) : (
                s.value
              )}
            </dd>
          </Reveal>
        ))}
      </dl>
      <Reveal trigger="intro" delay={1.05} y={16} className="flex flex-col gap-3">
        <ExternalButton href={stockistUrl} className="w-full">
          Find it at Planet Surf
        </ExternalButton>
        <ButtonLink href={`/collections/${c.slug}`} variant="secondary" className="w-full">
          Explore the {c.name} collection
        </ButtonLink>
        <p className="type-caption text-muted">Spyderbilt is sold at Planet Surf stores and planetsurfonline.com.</p>
      </Reveal>
    </div>
  );
}

function MobileStory({ product: p, collection: c, colour, setColour }: StoryProps) {
  const { stockistUrl } = useCatalog();
  const reduce = useReducedMotion();
  const sections = [
    { title: "Description", body: describeProduct(p) },
    {
      title: "Material and details",
      body: `${p.fabric}. ${p.type}. Wash cool, inside out, with similar colours; dry flat in the shade.`,
    },
    { title: "Size guide", body: `${sizesFor(p)}. Cut to the Spyderbilt fit: take your usual size.` },
    {
      title: "Delivery",
      body: "Spyderbilt is sold at Planet Surf stores and planetsurfonline.com, which handle delivery and collection.",
    },
    { title: "Returns and warranty", body: "Returns and warranty follow Planet Surf’s policy, in store or online." },
  ];

  return (
    <div className="flex flex-col gap-5 px-5 pt-5 lg:hidden">
      <Link href={`/collections/${c.slug}`} className="type-caption text-muted underline underline-offset-2">
        {c.name} collection
      </Link>
      <SplitText
        as="h1"
        trigger="intro"
        delay={0.2}
        text={p.name}
        className="type-display -mt-2 text-[48px] leading-[0.94] tracking-[-0.02em]"
      />
      <Colourways product={p} colour={colour} setColour={setColour} label="Colour" />
      <div className="flex items-center justify-between type-label">
        <p>
          <span className="text-muted">Sizes: </span>
          {sizesShort(p)}
        </p>
        <a href="#size-guide" className="underline underline-offset-2">
          Size guide
        </a>
      </div>
      <div className="relative pt-1">
        <DrawRule className="absolute inset-x-0 top-0 h-1 bg-ink" />
        <Accordion sections={sections} />
      </div>

      {/* Sticky action bar */}
      <motion.div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 px-5 py-3 backdrop-blur-sm"
        initial={reduce ? false : { y: "100%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.8 }}
      >
        <ExternalButton href={stockistUrl} className="w-full">
          Find it at Planet Surf
        </ExternalButton>
      </motion.div>
    </div>
  );
}

function Colourways({
  product: p,
  colour,
  setColour,
  label,
}: {
  product: Product;
  colour: string;
  setColour: (c: string) => void;
  label: string;
}) {
  const ring = useId();
  const { colourHex } = useCatalog();
  return (
    <div className="flex flex-col gap-3">
      <p className="flex gap-1.5 overflow-hidden type-label" aria-live="polite">
        <span className="text-muted">{label}:</span>
        <span className="relative inline-flex">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={colour}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            >
              {colour}
            </motion.span>
          </AnimatePresence>
        </span>
      </p>
      <div role="radiogroup" aria-label={label} className="flex gap-2">
        {p.colourways.map((name) => {
          const on = name === colour;
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              onClick={() => setColour(name)}
              className="group relative size-12 border border-rule p-1 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {on && (
                <motion.span
                  layoutId={ring}
                  className="absolute -inset-px border-2 border-ink"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span
                className="block size-full transition-transform duration-500 ease-out-expo group-hover:scale-90"
                style={{ background: colourHex[name] ?? "#888" }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Accordion({ sections }: { sections: { title: string; body: string }[] }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <div className="flex flex-col">
      {sections.map((s, i) => {
        const on = open === i;
        const panel = `${base}-panel-${i}`;
        return (
          <div key={s.title} id={s.title === "Size guide" ? "size-guide" : undefined} className="border-b border-rule">
            <button
              type="button"
              aria-expanded={on}
              aria-controls={panel}
              onClick={() => setOpen(on ? -1 : i)}
              className="flex w-full items-center justify-between py-4 text-left type-label"
            >
              {s.title}
              <motion.svg
                aria-hidden
                width="14"
                height="8"
                viewBox="0 0 14 8"
                fill="none"
                animate={{ rotate: on ? 180 : 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <path d="M1 1l6 6 6-6" stroke="currentColor" strokeWidth="1.5" />
              </motion.svg>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  id={panel}
                  key="panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                  className="overflow-hidden"
                >
                  <p className={cn("pb-5 type-body text-ink-2")}>{s.body}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
