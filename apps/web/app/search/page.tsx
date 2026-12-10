import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchView } from "@/components/search/SearchView";
import { PageShell } from "@/components/site/PageShell";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Spyderbilt items and collections.",
};

/** The query is URL data read on the client, so the view streams inside Suspense. */
export default function SearchPage() {
  return (
    <PageShell className="min-h-[70svh]">
      <Suspense fallback={<FieldShell />}>
        <SearchView />
      </Suspense>
    </PageShell>
  );
}

function FieldShell() {
  return (
    <div className="px-5 pt-6 lg:px-gutter lg:pt-10">
      <div className="flex h-16 items-center border-b-4 border-ink lg:h-[104px]">
        <span className="type-display pl-9 text-[36px] leading-[0.98] text-rule-2 lg:pl-14 lg:text-[72px]">
          Search Spyderbilt
        </span>
      </div>
    </div>
  );
}
