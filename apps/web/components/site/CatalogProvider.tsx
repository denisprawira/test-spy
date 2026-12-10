"use client";

import { createContext, use, useMemo, type ReactNode } from "react";
import { createCatalog, type Catalog, type CatalogData } from "@/lib/catalog";

const CatalogContext = createContext<Catalog | null>(null);

/** Hands the catalogue the root layout loaded from Strapi to client components. */
export function CatalogProvider({ data, children }: { data: CatalogData; children: ReactNode }) {
  const catalog = useMemo(() => createCatalog(data), [data]);
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

/** The catalogue in a client component. Server components use `await getCatalog()` instead. */
export function useCatalog(): Catalog {
  const catalog = use(CatalogContext);
  if (!catalog) throw new Error("useCatalog() needs <CatalogProvider>, which app/layout.tsx renders.");
  return catalog;
}
