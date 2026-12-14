import { Accessories } from "@/components/home/Accessories";
import { Campaign } from "@/components/home/Campaign";
import { CollectionsBand } from "@/components/home/CollectionsBand";
import { Featured } from "@/components/home/Featured";
import { Hero } from "@/components/home/Hero";
import { MenRail } from "@/components/home/MenRail";
import { NewArrivals } from "@/components/home/NewArrivals";
import { Ticker } from "@/components/home/Ticker";
import { Triptych } from "@/components/home/Triptych";
import { Women } from "@/components/home/Women";
import { PageShell } from "@/components/site/PageShell";
import { PageHead } from "@/components/ui/PageHead";
import { getHomePage } from "@/lib/cms/pages";

export default async function Home() {
  // Copy, photos and picks from the Home page in Strapi. Cached: see lib/cms/pages.ts.
  const home = await getHomePage();
  if (!home) {
    // Strapi has no Home page yet (a new deploy before its content is copied over).
    return (
      <PageShell>
        <PageHead title="Spyderbilt" lead="The new range is on its way. Check back soon." />
      </PageShell>
    );
  }
  return (
    <PageShell>
      <Hero hero={home.hero} />
      <Ticker items={home.ticker} />
      <Triptych tiles={home.shopBy} />
      <NewArrivals slugs={home.newArrivals} />
      <Featured featured={home.featured} />
      <MenRail slugs={home.menPicks} />
      <Women women={home.women} />
      <Accessories tiles={home.accessories} />
      <Campaign campaign={home.campaign} />
      <CollectionsBand />
    </PageShell>
  );
}
