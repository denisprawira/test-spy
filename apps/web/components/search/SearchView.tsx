"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { ItemCard } from "@/components/ui/ItemCard";
import { useCatalog } from "@/components/site/CatalogProvider";
import type { Audience, Product } from "@/lib/catalog";
import { EASE_OUT_EXPO, useReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/cn";

const RECENT_KEY = "spy-recent";
const DEFAULT_RECENT = ["denim", "crop tee", "backpack"];

/* Recent searches live in localStorage; a tiny store keeps every reader in step. */
let recentCache: string[] | null = null;
const recentListeners = new Set<() => void>();

function readRecent(): string[] {
  if (recentCache) return recentCache;
  recentCache = DEFAULT_RECENT;
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "null");
    if (Array.isArray(saved)) recentCache = saved.filter((s): s is string => typeof s === "string").slice(0, 5);
  } catch {}
  return recentCache;
}

function writeRecent(next: string[]) {
  recentCache = next;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
  recentListeners.forEach((l) => l());
}

function subscribeRecent(cb: () => void) {
  recentListeners.add(cb);
  return () => recentListeners.delete(cb);
}

const collectionLinks = [
  { label: "Tencel tees", href: "/collections/tencel" },
  { label: "Denim", href: "/collections/denim" },
  { label: "Dresses", href: "/collections/dresses" },
  { label: "Backpacks", href: "/search?q=backpack" },
  { label: "Lookbook", href: "/lookbook" },
];

const browseLinks = [
  { label: "Men", href: "/shop/men" },
  { label: "Women", href: "/shop/women" },
  { label: "Kids", href: "/shop/kids" },
  { label: "Accessories", href: "/shop/accessories" },
  { label: "Lookbook", href: "/lookbook" },
];

const categoryLabel: Record<Audience, string> = {
  men: "Men’s T-shirts",
  women: "Women’s T-shirts",
  kids: "Kids’ T-shirts",
  youth: "Youth T-shirts",
  accessories: "Bags and accessories",
};

/** Search chips group by what the item is, not just who it is for. */
function categoryOf(p: Product) {
  if (p.audience === "accessories") return categoryLabel.accessories;
  const kind = (p.meta.split(", ")[1] ?? "").toLowerCase();
  if (/tee|t-shirt/.test(kind)) return categoryLabel[p.audience];
  const plural: Record<string, string> = { dress: "Dresses", denim: "Denim", shirt: "Shirts", trousers: "Trousers" };
  return plural[kind] ?? kind.charAt(0).toUpperCase() + kind.slice(1);
}

const SUGGESTED = ["zordam-tencel-men-tee", "jihan-mini-dress"];

type Sort = "relevant" | "az" | "za";

/** [phone, desktop] labels for the sort control */
const sortLabels: Record<Sort, [string, string]> = {
  relevant: ["Sort: relevant", "Sort by: most relevant"],
  az: ["Sort: A to Z", "Sort by: name, A to Z"],
  za: ["Sort: Z to A", "Sort by: name, Z to A"],
};

/**
 * Search (Figma 27:368 open, 27:400 results, 27:429 no results). The query
 * lives in `?q=` but is written with history.replaceState, so typing never
 * waits on the server; results reflow with shared-layout animation.
 */
export function SearchView() {
  const { searchProducts } = useCatalog();
  const params = useSearchParams();
  const router = useRouter();
  const urlQ = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQ);
  const recent = useSyncExternalStore(subscribeRecent, readRecent, () => DEFAULT_RECENT);
  const inputRef = useRef<HTMLInputElement>(null);
  const written = useRef(urlQ);

  // Follow ?q= changes we didn't write ourselves (links, back/forward)
  useEffect(() => {
    if (urlQ !== written.current) {
      written.current = urlQ;
      setQuery(urlQ);
    }
  }, [urlQ]);

  useEffect(() => {
    const el = inputRef.current;
    if (el) {
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const v = query.trim();
      written.current = v;
      const next = v ? `/search?q=${encodeURIComponent(v)}` : "/search";
      if (next !== `${location.pathname}${location.search}`) window.history.replaceState(null, "", next);
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  const remember = (q: string) => {
    const v = q.trim().toLowerCase();
    if (!v) return;
    const next = [v, ...recent.filter((r) => r !== v)].slice(0, 5);
    writeRecent(next);
  };

  const clearRecent = () => {
    writeRecent([]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    remember(query);
    inputRef.current?.blur();
  };

  const q = query.trim();
  const { items } = useMemo(() => searchProducts(q), [searchProducts, q]);
  const state = !q ? "open" : items.length ? "results" : "empty";

  return (
    <div className="flex flex-col">
      <form role="search" onSubmit={submit} className="px-5 pt-6 lg:px-gutter lg:pt-10">
        <div className="relative flex h-16 items-center gap-3 lg:h-[104px] lg:gap-5">
          <Image src="/images/icon-search.svg" alt="" width={36} height={36} className="size-6 shrink-0 lg:size-9" />
          <label htmlFor="search-q" className="sr-only">
            Search Spyderbilt
          </label>
          <input
            id="search-q"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spyderbilt"
            autoComplete="off"
            spellCheck={false}
            className="type-display min-w-0 flex-1 bg-transparent text-[36px] leading-[0.98] tracking-[-0.015em] text-ink caret-accent outline-none placeholder:text-rule-2 lg:text-[72px] [&::-webkit-search-cancel-button]:hidden"
          />
          {q ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="shrink-0 type-label underline underline-offset-2"
            >
              Clear
            </button>
          ) : (
            <button type="button" onClick={() => router.back()} className="shrink-0 type-label underline underline-offset-2">
              Close
            </button>
          )}
          <motion.span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1 origin-left bg-ink"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.15 }}
          />
        </div>
      </form>

      <AnimatePresence mode="wait" initial={false}>
        {state === "open" && (
          <Panel key="open">
            <OpenState recent={recent} onPick={setQuery} onClear={clearRecent} />
          </Panel>
        )}
        {state === "results" && (
          <Panel key="results">
            <Results query={q} items={items} onOpen={() => remember(q)} />
          </Panel>
        )}
        {state === "empty" && (
          <Panel key="empty">
            <NoResults query={q} onPick={setQuery} />
          </Panel>
        )}
      </AnimatePresence>
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? undefined : { opacity: 0, y: -12, transition: { duration: 0.18 } }}
      transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

function Stagger({ i, children, className }: { i: number; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.05 + i * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

function OpenState({ recent, onPick, onClear }: { recent: string[]; onPick: (q: string) => void; onClear: () => void }) {
  const suggested = useCatalog().productsBySlugs(SUGGESTED);
  return (
    <div className="flex flex-col gap-10 px-5 pb-16 pt-8 lg:flex-row lg:gap-16 lg:px-gutter lg:pb-24 lg:pt-12">
      {recent.length > 0 && (
        <div className="flex w-full flex-col lg:w-[300px]">
          <p className="type-label text-muted">Recent searches</p>
          {recent.map((r, i) => (
            <Stagger key={r} i={i}>
              <button
                type="button"
                onClick={() => onPick(r)}
                className="group flex w-full items-center justify-between border-b border-rule py-3.5 text-left type-lead text-ink"
              >
                <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-2">{r}</span>
                <span aria-hidden className="text-muted opacity-0 transition-opacity group-hover:opacity-100">
                  ↖
                </span>
              </button>
            </Stagger>
          ))}
          <button type="button" onClick={onClear} className="self-start pt-4 type-label underline underline-offset-2">
            Clear recent searches
          </button>
        </div>
      )}
      <div className="flex w-full flex-col lg:w-[380px]">
        <p className="type-label text-muted">Collections</p>
        {collectionLinks.map((l, i) => (
          <Stagger key={l.label} i={i + 2}>
            <BigRow href={l.href} label={l.label} />
          </Stagger>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="type-label text-muted">Suggested items</p>
        <div className="grid grid-cols-2 gap-4 pt-4 lg:flex">
          {suggested.map((p, i) => (
            <Stagger key={p.slug} i={i + 5} className="lg:w-[212px]">
              <ItemCard
                product={p}
                sizes="(min-width: 1024px) 212px, 50vw"
                crop={p.slug === "jihan-mini-dress" ? { size: 121.95, left: -10.98, top: -4.88 } : null}
              />
            </Stagger>
          ))}
        </div>
      </div>
    </div>
  );
}

function BigRow({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group relative flex items-center justify-between overflow-hidden border-b border-rule py-3.5 type-display text-[36px] leading-none tracking-[-0.012em] lg:text-[44px]"
    >
      <span className="relative z-10 transition-transform duration-500 ease-out-expo group-hover:translate-x-3">{label}</span>
      <svg
        aria-hidden
        width="28"
        height="20"
        viewBox="0 0 18 12"
        fill="none"
        className="relative z-10 -translate-x-4 opacity-0 transition-[translate,opacity] duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100"
      >
        <path d="M0 6h16M11 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
      />
    </Link>
  );
}

function Results({ query, items, onOpen }: { query: string; items: Product[]; onOpen: () => void }) {
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("relevant");
  const [filterOpen, setFilterOpen] = useState(false);
  const [colour, setColour] = useState<string | null>(null);

  // A new query starts unfiltered
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    setCategory(null);
    setColour(null);
  }

  const colours = useMemo(() => [...new Set(items.flatMap((p) => p.colourways))], [items]);
  const categories = useMemo(() => [...new Set(items.map(categoryOf))], [items]);

  const shown = useMemo(() => {
    let list = items.filter(
      (p) => (!category || categoryOf(p) === category) && (!colour || p.colourways.includes(colour)),
    );
    if (sort === "az") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "za") list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [items, category, colour, sort]);

  return (
    <div className="flex flex-col pb-16 lg:pb-32">
      <div className="flex flex-col gap-5 px-5 pt-6 lg:gap-6 lg:px-gutter lg:pt-12">
        <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 lg:gap-x-6">
          <span className="type-label">
            <motion.span key={shown.length} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="inline-block">
              {shown.length}
            </motion.span>{" "}
            {shown.length === 1 ? "item" : "items"}
          </span>
          <span className="type-body-sm text-ink-2">
            match “{query}”<span className="hidden sm:inline"> across Spyderbilt collections</span>
          </span>
        </p>
        {categories.length > 1 && (
          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto">
            <span className="hidden shrink-0 type-caption text-muted sm:inline">In categories:</span>
            {categories.map((c) => {
              const on = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCategory(on ? null : c)}
                  className={cn(
                    "relative h-10 shrink-0 overflow-hidden border border-ink px-6 type-caption transition-colors duration-300",
                    on ? "text-paper" : "text-ink hover:bg-ink/5",
                  )}
                >
                  {on && (
                    <motion.span
                      layoutId="chip-fill"
                      className="absolute inset-0 bg-ink"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="relative">{c}</span>
                </button>
              );
            })}
          </div>
        )}
        {/* Phones: Filter and Sort share the row 50/50 (mobile frame); desktop: either end */}
        <div className="grid grid-cols-2 gap-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:pt-10">
          <button
            type="button"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((v) => !v)}
            className="flex h-12 items-center justify-center gap-3 border border-ink px-6 type-label transition-colors hover:bg-ink hover:text-paper"
          >
            Filter
            {colour && <span className="size-2 rounded-full bg-accent" aria-label="1 filter on" />}
          </button>
          <label className="relative flex h-12 items-center justify-center border border-ink type-label has-focus-visible:outline-[3px] has-focus-visible:outline-offset-2 has-focus-visible:outline-accent lg:justify-start lg:border-rule-2 lg:pl-4 lg:pr-12 lg:type-caption">
            <span className="sr-only">Sort</span>
            {/* The native select sits invisibly on top, so it keeps the platform picker */}
            <span aria-hidden className="lg:hidden">
              {sortLabels[sort][0]}
            </span>
            <span aria-hidden className="hidden lg:inline">
              {sortLabels[sort][1]}
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="absolute inset-0 cursor-pointer appearance-none opacity-0"
            >
              <option value="relevant">Sort by: most relevant</option>
              <option value="az">Sort by: name, A to Z</option>
              <option value="za">Sort by: name, Z to A</option>
            </select>
            <svg aria-hidden width="14" height="8" viewBox="0 0 14 8" fill="none" className="pointer-events-none absolute right-4 hidden lg:block">
              <path d="M1 1l6 6 6-6" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </label>
        </div>
        <AnimatePresence initial={false}>
          {filterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 pb-2" role="group" aria-label="Colourway">
                <span className="mr-2 type-caption text-muted">Colourway:</span>
                {colours.map((c) => {
                  const on = colour === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setColour(on ? null : c)}
                      className={cn(
                        "h-9 border px-4 type-caption transition-colors",
                        on ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink",
                      )}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        aria-hidden
        className="mt-8 hidden h-1 origin-left bg-ink lg:block"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
      />

      <LayoutGroup>
        <motion.ul
          layout
          onClickCapture={onOpen}
          className="grid grid-cols-2 gap-x-3 gap-y-8 px-5 pt-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12 lg:px-gutter lg:pt-8"
        >
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.25 } }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: Math.min(i, 8) * 0.04 }}
              >
                <ItemCard product={p} sizes="(min-width: 1024px) 21vw, 50vw" />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </LayoutGroup>
    </div>
  );
}

function NoResults({ query, onPick }: { query: string; onPick: (q: string) => void }) {
  const guess = useCatalog().suggestQuery(query);
  return (
    <div className="flex flex-col gap-12 px-5 pb-16 pt-10 lg:flex-row lg:gap-16 lg:px-gutter lg:pb-24 lg:pt-14">
      <div className="flex flex-col gap-6 lg:w-[540px]">
        <motion.h2
          className="type-display text-[44px] leading-[0.94] tracking-[-0.02em] lg:text-[72px]"
          initial={{ opacity: 0, y: 30, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          Nothing for “{query}”
        </motion.h2>
        {guess && (
          <p className="type-lead text-ink-2">
            Did you mean{" "}
            <button
              type="button"
              onClick={() => onPick(guess)}
              className="text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {guess}?
            </button>
          </p>
        )}
        <p className="max-w-[420px] type-body-sm text-ink-2">
          Check the spelling, try a broader word like “tee” or “bag”, or browse a category.
        </p>
      </div>
      <div className="flex flex-1 flex-col">
        <p className="type-caption text-muted">Browse instead</p>
        {browseLinks.map((l, i) => (
          <Stagger key={l.label} i={i}>
            <BigRow href={l.href} label={l.label} />
          </Stagger>
        ))}
      </div>
    </div>
  );
}
