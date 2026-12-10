import { ViewTransition, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Wraps each page so route changes play the page-out / page-in view
 * transition (see globals.css). Lives in pages, not the layout: layouts
 * persist across navigations, so enter/exit would never fire there.
 */
export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main className={cn("relative", className)}>{children}</main>
    </ViewTransition>
  );
}
