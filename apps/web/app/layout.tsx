import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import { Cursor } from "@/components/motion/Cursor";
import { Preloader } from "@/components/motion/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CatalogProvider } from "@/components/site/CatalogProvider";
import { Footer } from "@/components/site/Footer";
import { getCatalogData } from "@/lib/cms/catalog";
import { FooterMast } from "@/components/site/FooterMast";
import { Header } from "@/components/site/Header";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Spyderbilt — Tencel tees, denim, dresses and bags",
    template: "%s — Spyderbilt",
  },
  description:
    "Tencel tees, denim, dresses and bags for men, women and kids. Spyderbilt is sold at Planet Surf stores and planetsurfonline.com.",
};

export const viewport: Viewport = {
  themeColor: "#f7f5f0",
};

/** Hides the first-visit curtain before paint when it has already played. */
const introScript = `try{if(sessionStorage.getItem('spy-intro')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-seen')}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The catalogue from Strapi, for client components (useCatalog). Cached: see lib/cms/catalog.ts.
  const catalog = await getCatalogData();
  return (
    <html lang="en" className={`${bricolage.variable} ${sourceSerif.variable}`} suppressHydrationWarning>
      <body className="grain min-h-dvh bg-paper text-ink">
        <Script id="intro-seen" strategy="beforeInteractive">
          {introScript}
        </Script>
        <CatalogProvider data={catalog}>
          <SmoothScroll>
            <Preloader />
            <Header />
            {children}
            <Footer />
            <FooterMast />
            <Cursor />
          </SmoothScroll>
        </CatalogProvider>
      </body>
    </html>
  );
}
