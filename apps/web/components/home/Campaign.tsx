"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { live, useReducedMotion } from "@/lib/intro";
import { useRef } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import type { HomeContent } from "@/lib/cms/pages";

/**
 * Campaign / night poster. On desktop the section pins: the night photo opens
 * from a framed window to full bleed while "Street season" slides in from the
 * right, then the lede and button arrive and the section releases.
 */
type CampaignProps = { campaign: HomeContent["campaign"] };

export function Campaign({ campaign }: CampaignProps) {
  return (
    <>
      <PinnedCampaign campaign={campaign} />
      <MobileCampaign campaign={campaign} />
    </>
  );
}

function PinnedCampaign({ campaign }: CampaignProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.55],
    ["inset(14% 20% 14% 20%)", "inset(0% 0% 0% 0%)"],
  );
  const scale = useTransform(scrollYProgress, [0, 0.6, 1], [1.35, 1.05, 1]);
  const titleX = useTransform(scrollYProgress, [0.1, 0.65], ["55%", "0%"]);
  const titleOpacity = useTransform(scrollYProgress, [0.1, 0.3], [0, 1]);
  const scrim = useTransform(scrollYProgress, [0.3, 0.7], [0, 1]);

  return (
    <section
      ref={ref}
      aria-label={`${campaign.title} campaign`}
      className="relative mt-32 hidden h-[220vh] bg-paper lg:block"
    >
      <div className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden">
        <motion.div className="absolute inset-0 bg-ink" style={live(reduce, { clipPath })}>
          <motion.div className="absolute inset-0" style={live(reduce, { scale })}>
            <Photo photo={campaign.photo} sizes="(min-width: 1024px) 100vw, 1px" />
          </motion.div>
          <motion.div
            className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-b from-ink/0 to-ink/90"
            style={live(reduce, { opacity: scrim })}
          />
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[2.2vw] px-gutter pb-[4vw] text-paper">
          <motion.h2
            aria-label={campaign.title}
            className="type-display -ml-[0.55vw] whitespace-nowrap text-[15.28vw] leading-[0.86] tracking-[-0.02em]"
            style={live(reduce, { x: titleX, opacity: titleOpacity })}
          >
            {campaign.title}
          </motion.h2>
          <div className="flex items-end justify-between gap-10">
            <SplitText
              as="p"
              amount={1}
              text={campaign.line}
              className="type-lead max-w-[520px]"
              stagger={0.03}
            />
            <Reveal amount={1} y={20} delay={0.3}>
              <ButtonLink href={campaign.href} variant="outline-light">
                See the lookbook
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Mobile: Campaign / Ink band, photo above and the title on ink below. */
function MobileCampaign({ campaign }: CampaignProps) {
  return (
    <section aria-label={`${campaign.title} campaign`} className="mt-16 bg-ink text-paper lg:hidden">
      <div className="relative h-[420px] overflow-hidden">
        <Photo photo={campaign.photo} sizes="(min-width: 1024px) 1px, 100vw" position="58% 50%" />
      </div>
      <div className="flex flex-col gap-4 px-5 pb-10 pt-6">
        <SplitText as="h2" text={campaign.title} className="type-display text-[44px] leading-none tracking-[-0.02em]" />
        <Reveal y={16} delay={0.15}>
          <p className="type-body text-paper/85">{campaign.line}</p>
        </Reveal>
      </div>
    </section>
  );
}
