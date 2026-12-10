"use client";

import { useLenis } from "lenis/react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCatalog } from "@/components/site/CatalogProvider";
import { nav } from "@/lib/data";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "@/lib/intro";
import { cn } from "@/lib/cn";

/**
 * Brand header: wordmark, eight destinations, a visible search field. No
 * account, wishlist or bag: there is no checkout on this site. Tucks away while
 * scrolling down and returns on the way up; stays anchored during route
 * transitions.
 */
export function Header() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 240 && y > prev);
  });

  // Close the menu and show the bar whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setHidden(false);
  }

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <motion.header
        className="sticky top-0 z-50 bg-paper"
        style={{ viewTransitionName: "site-header" }}
        animate={{ y: hidden && !menuOpen ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <div className="flex h-9 items-center justify-center bg-ink type-caption text-paper">
          <span className="hidden sm:inline">Spyderbilt is sold at Planet Surf stores and planetsurfonline.com</span>
          <span className="sm:hidden">Sold at Planet Surf</span>
        </div>

        {/* Desktop bar */}
        <div className="hidden h-[76px] items-center gap-10 border-b border-rule px-gutter lg:flex">
          <Wordmark className="text-[30px] tracking-[-0.01em]" />
          <nav aria-label="Main" className="flex items-start gap-[26px]">
            {nav.map((item) => (
              <RollLink key={item.href} href={item.href} current={isCurrent(item.href)}>
                {item.label}
              </RollLink>
            ))}
          </nav>
          <div className="flex-1" />
          <Link
            href="/search"
            className="group flex h-11 w-[300px] shrink-0 items-center gap-2.5 border border-rule-2 bg-paper px-3.5 transition-colors duration-300 hover:border-ink"
          >
            <img
              src="/images/icon-search.svg"
              alt=""
              width={24}
              height={24}
              className="size-6 transition-transform duration-500 ease-out-expo group-hover:-rotate-12 group-hover:scale-110"
            />
            <span className="type-label flex-1 text-left text-muted transition-colors group-hover:text-ink">
              Search items and collections
            </span>
          </Link>
        </div>

        {/* Mobile bar */}
        <div className="flex h-14 items-center gap-1 border-b border-rule px-2 lg:hidden">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex size-11 items-center justify-center"
          >
            {menuOpen ? (
              <span className="type-label">Close</span>
            ) : (
              <img src="/images/icon-menu.svg" alt="" width={24} height={24} className="size-6" />
            )}
          </button>
          <Wordmark className="text-[22px] tracking-[-0.01em]" />
          <div className="flex-1" />
          <Link href="/search" aria-label="Search" className="flex size-11 items-center justify-center">
            <img src="/images/icon-search.svg" alt="" width={24} height={24} className="size-6" />
          </Link>
        </div>
      </motion.header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} isCurrent={isCurrent} />
    </>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label="Spyderbilt, home" className={cn("group type-display flex leading-none", className)}>
      {Array.from("SPYDERBILT").map((ch, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-[0.12em]"
          style={{ transitionDelay: `${i * 22}ms` }}
        >
          {ch}
        </span>
      ))}
    </Link>
  );
}

/** Nav link whose label rolls up to a second copy on hover. */
function RollLink({ href, current, children }: { href: string; current: boolean; children: string }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn("group relative block overflow-hidden type-label", current && "underline underline-offset-[3px]")}
    >
      <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 block translate-y-full text-accent transition-transform duration-500 ease-out-expo group-hover:translate-y-0"
      >
        {children}
      </span>
    </Link>
  );
}

function MobileMenu({
  open,
  onClose,
  isCurrent,
}: {
  open: boolean;
  onClose: () => void;
  isCurrent: (href: string) => boolean;
}) {
  const { stockistUrl } = useCatalog();
  const lenis = useLenis();
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[92px] z-40 flex flex-col justify-between overflow-y-auto bg-ink px-5 pb-8 pt-6 text-paper lg:hidden"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.7, ease: EASE_IN_OUT_QUART }}
          data-lenis-prevent
        >
          <nav aria-label="Mobile">
            <ul>
              {nav.map((item, i) => (
                <li key={item.href} className="overflow-hidden border-b border-paper/15">
                  <motion.div
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-110%" }}
                    transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      className="flex items-center justify-between py-2 type-display text-[44px] leading-none tracking-[-0.02em] aria-[current=page]:text-accent"
                    >
                      {item.label}
                      <span className="type-caption text-paper/50">{String(i + 1).padStart(2, "0")}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </nav>
          <motion.div
            className="mt-10 flex flex-col gap-3 type-label"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.6 } }}
            exit={{ opacity: 0 }}
          >
            <a href={stockistUrl} target="_blank" rel="noreferrer" className="link-draw self-start">
              Where to find it
            </a>
            <p className="type-caption text-paper/60">Sold at Planet Surf stores and planetsurfonline.com</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
