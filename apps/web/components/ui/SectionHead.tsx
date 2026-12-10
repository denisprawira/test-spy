import Link from "next/link";
import { DrawRule, Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  link?: { href: string; label: string };
  className?: string;
  /** Right-hand caption instead of a link */
  aside?: string;
  tone?: "light" | "dark";
};

/**
 * Every section opens on the 4px ink rule with the head flush under it; one
 * underlined text link at the far edge, sentence case. Never an eyebrow.
 */
export function SectionHead({ title, link, aside, className, tone = "light" }: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn("relative flex w-full items-end gap-8 pt-6", dark ? "text-paper" : "text-ink", className)}>
      <DrawRule className={cn("absolute inset-x-0 top-0 h-1", dark ? "bg-paper" : "bg-ink")} />
      <SplitText
        as="h2"
        text={title}
        className="type-display min-w-0 flex-1 text-[clamp(36px,5vw,72px)] leading-[0.98] tracking-[-0.015em]"
      />
      {link && (
        <Reveal delay={0.3} y={12}>
          <Link href={link.href} className="type-label link-draw whitespace-nowrap pb-0.5">
            {link.label}
          </Link>
        </Reveal>
      )}
      {aside && (
        <Reveal delay={0.3} y={12}>
          <p className={cn("type-caption whitespace-nowrap", dark ? "text-paper/70" : "text-muted")}>{aside}</p>
        </Reveal>
      )}
    </div>
  );
}
