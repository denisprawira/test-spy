"use client";

import Image from "next/image";
import { motion, useMotionValue, useMotionTemplate, useSpring } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { Photo } from "@/components/ui/Photo";
import type { Product } from "@/lib/catalog";
import { detailCrops, type Crop } from "@/lib/data";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, useIntroReady, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

const FULL: Crop = { size: 100, left: 0, top: 0 };

/**
 * Item gallery (Figma 27:309). Desktop: the 3:4 main photo (the morph target
 * from the card you clicked) over a row of three detail crops. Picking a crop
 * glides the main frame into that region; hovering the main frame follows the
 * pointer with a loupe zoom. Mobile: a swipe strip with a photo counter.
 */
export function ItemGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const crops = [FULL, ...detailCrops];

  return (
    <>
      <div className="hidden w-[60.625%] shrink-0 flex-col gap-3 lg:flex">
        <MainFrame product={product} crop={crops[active]} />
        <div className="grid grid-cols-3 gap-3">
          {detailCrops.map((crop, i) => {
            const on = active === i + 1;
            return (
              <button
                key={i}
                type="button"
                aria-label={on ? "Show the full photo" : `Show detail ${i + 1} of ${detailCrops.length}`}
                aria-pressed={on}
                onClick={() => setActive(on ? 0 : i + 1)}
                data-cursor={on ? "Back" : "Detail"}
                className="group relative aspect-[250/333] outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <ParallaxPhoto
                  photo={product.photo}
                  crop={crop}
                  sizes="18vw"
                  className="absolute inset-0"
                  reveal="up"
                  revealDelay={0.45 + i * 0.1}
                  trigger="intro"
                  strength={0.04}
                />
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-0 border-ink transition-[border-width] duration-500 ease-out-expo",
                    on ? "border-[3px]" : "border-0 group-hover:border",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      <MobileStrip product={product} crops={crops} />
    </>
  );
}

function MainFrame({ product, crop }: { product: Product; crop: Crop }) {
  const reduce = useReducedMotion();
  const introReady = useIntroReady();
  const p = product.photo;
  const [loupe, setLoupe] = useState(false);
  const ox = useMotionValue(50);
  const oy = useMotionValue(50);
  const sx = useSpring(ox, { stiffness: 220, damping: 32 });
  const sy = useSpring(oy, { stiffness: 220, damping: 32 });
  const transformOrigin = useMotionTemplate`${sx}% ${sy}%`;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ox.set(((e.clientX - r.left) / r.width) * 100);
    oy.set(((e.clientY - r.top) / r.height) * 100);
  };

  return (
    <div
      data-morph
      onPointerEnter={(e) => e.pointerType === "mouse" && setLoupe(true)}
      onPointerLeave={() => setLoupe(false)}
      onPointerMove={move}
      className="relative aspect-[776/1035] w-full cursor-zoom-in overflow-hidden bg-paper-2 [view-transition-class:morph] [view-transition-name:item-photo]"
    >
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.08 }}
        animate={introReady ? { scale: loupe && !reduce ? 1.9 : 1 } : undefined}
        transition={{ duration: loupe ? 0.9 : 1.6, ease: EASE_OUT_EXPO }}
        style={{ transformOrigin }}
      >
        <motion.div
          className="absolute"
          initial={false}
          animate={{ width: `${crop.size}%`, height: `${crop.size}%`, left: `${crop.left}%`, top: `${crop.top}%` }}
          transition={{ duration: reduce ? 0 : 1.1, ease: EASE_IN_OUT_QUART }}
        >
          <Image
            src={p.src}
            alt={p.alt}
            fill
            // Hidden below lg: let small screens pick the tiniest candidate
            sizes="(min-width: 1024px) 60vw, 1px"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

function MobileStrip({ product, crops }: { product: Product; crops: Crop[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="flex flex-col gap-3 lg:hidden">
      <div
        ref={ref}
        data-lenis-prevent-wheel
        aria-label="Photos"
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto border-y border-ink"
      >
        {crops.map((crop, i) => (
          <div
            key={i}
            data-morph={i === 0 ? "" : undefined}
            className={cn(
              "relative aspect-[3/4] w-full shrink-0 snap-start overflow-hidden",
              i === 0 && "[view-transition-class:morph] max-lg:[view-transition-name:item-photo]",
            )}
          >
            <Photo
              photo={product.photo}
              crop={crop.size === 100 ? undefined : crop}
              sizes="(min-width: 1024px) 1px, 100vw"
            />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-5 type-caption text-muted">
        <span aria-live="polite">
          Photo {index + 1} of {crops.length}
        </span>
        <span className="flex gap-1.5" aria-hidden>
          {crops.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-[3px] rounded-full bg-ink transition-[width,opacity] duration-500 ease-out-expo",
                i === index ? "w-6 opacity-100" : "w-2 opacity-30",
              )}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
