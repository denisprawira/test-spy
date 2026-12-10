import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Square ink block (primary) and 1px outlined block (secondary), 48px tall,
 * Bricolage Medium, sentence case. Hover wipes a fill up from the bottom while
 * the label rolls; pressed nudges 1px; no width/height transitions.
 */
type Variant = "primary" | "secondary" | "light" | "outline-light";

const variants: Record<Variant, { base: string; fill: string; hoverText: string }> = {
  primary: { base: "bg-ink text-paper", fill: "bg-accent", hoverText: "text-accent-ink" },
  secondary: { base: "border border-ink text-ink", fill: "bg-ink", hoverText: "text-paper" },
  light: { base: "bg-paper text-ink", fill: "bg-accent", hoverText: "text-accent-ink" },
  "outline-light": { base: "border border-paper text-paper", fill: "bg-paper", hoverText: "text-ink" },
};

function Inner({ children, variant }: { children: ReactNode; variant: Variant }) {
  const v = variants[variant];
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out-expo group-hover/btn:scale-y-100",
          v.fill,
        )}
      />
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-out-expo group-hover/btn:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover/btn:translate-y-0",
            v.hoverText,
          )}
        >
          {children}
        </span>
      </span>
    </>
  );
}

const base =
  "group/btn relative inline-flex h-12 shrink-0 items-center justify-center overflow-hidden whitespace-nowrap px-7 type-label active:translate-y-px";

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link {...props} className={cn(base, variants[variant].base, className)}>
      <Inner variant={variant}>{children}</Inner>
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button {...props} className={cn(base, variants[variant].base, className)}>
      <Inner variant={variant}>{children}</Inner>
    </button>
  );
}

export function ExternalButton({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<"a"> & { variant?: Variant }) {
  return (
    <a target="_blank" rel="noreferrer" {...props} className={cn(base, variants[variant].base, className)}>
      <Inner variant={variant}>{children}</Inner>
    </a>
  );
}
