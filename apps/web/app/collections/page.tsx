import type { Metadata } from "next";
import { CollectionTile, type TileScale } from "@/components/collections/CollectionTile";
import { PageShell } from "@/components/site/PageShell";
import { PageHead } from "@/components/ui/PageHead";
import type { Collection } from "@/lib/catalog";
import { getCatalog } from "@/lib/cms/catalog";
import type { CollectionSlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Collections",
  description: "Seven families, one attitude. Pick a Spyderbilt collection and see every piece in it.",
};

/** Row layout from Figma 27:208 */
const rows: { scale: TileScale; slugs: CollectionSlug[] }[] = [
  { scale: "xl", slugs: ["tencel", "oversize"] },
  { scale: "md", slugs: ["denim", "dresses", "shirts-and-koko"] },
  { scale: "lg", slugs: ["kids-and-youth", "bags-and-accessories"] },
];

export default async function CollectionsPage() {
  const { getCollection } = await getCatalog();
  return (
    <PageShell>
      <PageHead
        title="Collections"
        lead="Seven families, one attitude. Pick a collection and see every piece in it."
      />
      <div className="flex flex-col gap-3 px-5 pb-16 lg:gap-4 lg:px-gutter lg:pb-32">
        {rows.map((row, r) => {
          // Only collections Strapi has: a new, empty Strapi has none yet.
          const collections = row.slugs.map(getCollection).filter((c): c is Collection => Boolean(c));
          if (collections.length === 0) return null;
          return (
            <div key={row.scale} className="flex flex-col gap-3 md:flex-row lg:gap-4">
              {collections.map((collection, i) => (
                <CollectionTile
                  key={collection.slug}
                  collection={collection}
                  scale={row.scale}
                  index={i}
                  priority={r === 0}
                  sizes={row.slugs.length === 3 ? "(min-width: 768px) 30vw, 100vw" : "(min-width: 768px) 45vw, 100vw"}
                  className="md:flex-1"
                />
              ))}
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
