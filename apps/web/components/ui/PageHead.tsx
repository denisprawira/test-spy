import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { cn } from "@/lib/cn";

type Props = {
  title: string;
  lead: string;
  className?: string;
  /** Optional row under the lead (e.g. a count or filters) */
  children?: React.ReactNode;
};

/**
 * Page opener from the Collections frame (27:205): the giant display word with
 * the lead tucked against its baseline. Characters rise in with a slight tilt.
 */
export function PageHead({ title, lead, className, children }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 px-5 pb-6 pt-6 lg:flex-row lg:items-end lg:gap-12 lg:px-gutter lg:pb-12 lg:pt-14",
        className,
      )}
    >
      <SplitText
        as="h1"
        by="char"
        tilt
        trigger="intro"
        stagger={0.03}
        text={title}
        className="type-display whitespace-nowrap text-[48px] leading-[0.88] tracking-[-0.02em] lg:text-[clamp(96px,11.67vw,168px)]"
      />
      <Reveal trigger="intro" delay={0.45} y={20} className="flex flex-col gap-4 lg:w-[360px] lg:pb-2">
        <p className="type-body text-ink-2 lg:text-[24px] lg:leading-[1.35] lg:tracking-[-0.002em]">{lead}</p>
        {children}
      </Reveal>
    </div>
  );
}
