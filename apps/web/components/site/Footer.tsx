import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { getCatalog } from "@/lib/cms/catalog";

const explore = [
  { href: "/shop/men", label: "Men" },
  { href: "/shop/women", label: "Women" },
  { href: "/shop/kids", label: "Kids" },
  { href: "/shop/accessories", label: "Accessories" },
  { href: "/lookbook", label: "Lookbook" },
];

const brandLinks = (stockistUrl: string) => [
  { href: "/about", label: "About Spyderbilt" },
  { href: "/collections", label: "Collections" },
  { href: stockistUrl, label: "Where to find it", external: true },
  { href: "mailto:info@planetsurfonline.com", label: "Contact us", external: true },
];

const follow = ["Instagram", "Facebook", "YouTube", "TikTok"];

export async function Footer() {
  const brand = brandLinks((await getCatalog()).stockistUrl);
  return (
    <footer className="border-t border-rule-2 bg-paper-2 px-5 pb-10 pt-12 lg:px-gutter lg:pb-12 lg:pt-16">
      <div className="flex flex-col gap-10 lg:gap-16">
        {/* Newsletter */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-16">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <SplitText
              as="h2"
              text="New drops, first"
              className="type-display text-[44px] leading-none tracking-[-0.012em]"
            />
            <Reveal y={16} delay={0.15}>
              <p className="hidden type-lead text-ink-2 lg:block">
                One email when a new collection or lookbook lands.
              </p>
            </Reveal>
          </div>
          <NewsletterForm className="w-full lg:w-auto" />
        </div>

        {/* Links */}
        <div className="flex flex-col-reverse gap-10 lg:flex-row lg:gap-8 lg:border-t lg:border-rule-2 lg:pt-8">
          <div className="flex flex-col gap-3 lg:w-[420px] lg:gap-4">
            <p className="type-display text-[32px] leading-none tracking-[-0.01em] lg:text-[40px]">SPYDERBILT</p>
            <p className="type-body-sm text-ink-2">
              Spyderbilt is sold online by Planet Surf Indonesia, Jl. Mertasari No. 7, Br. Pengubengan Kangin,
              Kerobokan, Kuta, Badung, Bali. WhatsApp 0878 339 485,{" "}
              <a href="mailto:info@planetsurfonline.com" className="link-grow">
                info@planetsurfonline.com
              </a>
              .
            </p>
            <p className="type-caption text-muted lg:hidden">© 2026 Planet Surf Indonesia</p>
          </div>
          <div className="hidden flex-1 lg:block" />
          <div className="flex gap-6 lg:gap-8">
            <Column title="Explore">
              {explore.map((l) => (
                <Link key={l.href} href={l.href} className="link-grow self-start">
                  {l.label}
                </Link>
              ))}
            </Column>
            <Column title="Brand">
              {brand.map((l) =>
                l.external ? (
                  <a key={l.href} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="link-grow self-start">
                    {l.label}
                  </a>
                ) : (
                  <Link key={l.href} href={l.href} className="link-grow self-start">
                    {l.label}
                  </Link>
                ),
              )}
            </Column>
            <Column title="Follow" className="hidden lg:flex">
              {follow.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </Column>
          </div>
        </div>

        {/* Legal */}
        <div className="hidden items-start gap-6 type-caption lg:flex">
          <p className="flex-1 text-muted">© 2026 Planet Surf Indonesia. All rights reserved.</p>
          <span>Privacy policy</span>
          <span>Terms and conditions</span>
        </div>
      </div>
    </footer>
  );
}

function Column({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-1 flex-col gap-3 type-label lg:w-[150px] lg:flex-none ${className ?? ""}`}>
      <p className="text-muted">{title}</p>
      {children}
    </div>
  );
}
