import type { Metadata } from "next";
import Header from "@/components/navigation/Header";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/providers/SmoothScroll";
import ScrollProgress from "@/components/animations/ScrollProgress";
import Preloader from "@/components/animations/Preloader";
import ToTop from "@/components/shared/ToTop";
import {
  siteSettings,
  contactSettings,
  seoSettings,
  headerSettings,
  footerSettings,
  socialSettings,
  publicCategories,
  navRows,
  siteUrl,
  maintenanceSettings,
} from "@/lib/cms/public";
import { headers } from "next/headers";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import { site as staticSite } from "@/lib/data/site";
import { footerNav as staticFooterNav, legalNav as staticLegalNav } from "@/lib/data/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const site = await siteSettings();
  const seo = await seoSettings();
  const s = { ...staticSite, ...site };
  const base = siteUrl();
  return {
    metadataBase: new URL(base),
    title: {
      default: seo.defaultTitle || `${s.name} — ${s.tagline}`,
      template: seo.titleTemplate || `%s · ${s.name}`,
    },
    description: seo.defaultDescription || s.description,
    keywords: seo.keywords,
    authors: [{ name: s.developerName || staticSite.developer.name }],
    openGraph: {
      type: "website",
      siteName: s.name,
      title: seo.defaultTitle || `${s.name} — ${s.tagline}`,
      description: seo.defaultDescription || s.description,
      url: base,
      images: [{ url: seo.defaultOgImage || "/images/hero-cleanroom.jpg", width: 2600, height: 1733, alt: `${s.name} — sterile manufacturing environment` }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.defaultTitle || `${s.name} — ${s.tagline}`,
      description: seo.defaultDescription || s.description,
      images: [seo.defaultOgImage || "/images/hero-cleanroom.jpg"],
    },
    robots: { index: seo.index !== false, follow: seo.follow !== false },
    alternates: { canonical: "/" },
  };
}

function buildFooter(cols: Awaited<ReturnType<typeof navRows>>) {
  const map = new Map<string, { label: string; href: string }[]>();
  for (const c of cols) {
    const h = c.heading || "Links";
    if (!map.has(h)) map.set(h, []);
    map.get(h)!.push({ label: c.label, href: c.href });
  }
  return Array.from(map.entries()).map(([heading, links]) => ({ heading, links }));
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = { ...staticSite, ...(await siteSettings()) };
  const contact = { ...staticSite.contact, ...(await contactSettings()) };
  const hs = await headerSettings();
  const header = {
    ctaLabel: hs.ctaLabel || "Request a Quote",
    ctaHref: hs.ctaHref || "/request-a-quote",
    ctaVisible: hs.ctaVisible !== false,
  };
  const footer = await footerSettings();
  const social = { ...staticSite.social, ...socialSettings() };
  const categories = await publicCategories();
  const primary = (await navRows("header")).map((n) => ({ label: n.label, href: n.href, mega: n.mega === "mega" ? ("products" as const) : undefined }));
  const mega = (await navRows("mega")).map((n) => ({ heading: n.heading || "Discover", label: n.label, href: n.href, note: n.note || undefined }));
  const footerCols = buildFooter(await navRows("footer"));
  const legal = (await navRows("legal")).length ? (await navRows("legal")).map((l) => ({ label: l.label, href: l.href })) : staticLegalNav;

  // Maintenance mode — show a branded notice on public pages. Staff bypass with ?preview=1 cookie "lp_staff".
  const maint = await maintenanceSettings();
  if (maint && maint.enabled) {
    let staff = false;
    try {
      const h = await headers();
      const cookie = h.get("cookie") || "";
      staff = /\blp_staff=1\b/.test(cookie);
    } catch { /* noop */ }
    if (!staff) {
      return <MaintenanceScreen title={maint.title} body={maint.body} siteName={site.name} contactEmail={contact.email} />;
    }
  }

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <SmoothScroll>
        <Preloader />
        <div id="top" />
        <Header
          nav={primary.length ? primary : staticSiteFallbackNav()}
          categories={categories}
          header={header}
          mega={mega}
        />
        <main id="main">{children}</main>
        <Footer
          site={site}
          contact={contact}
          social={social}
          footerNav={footerCols.length ? footerCols : staticFooterNav}
          legalNav={legal}
          footer={footer}
        />
        <ToTop />
      </SmoothScroll>
      <div className="grain" aria-hidden="true" />
    </>
  );
}

function staticSiteFallbackNav() {
  return [
    { label: "Home", href: "/", mega: undefined },
    { label: "About", href: "/about", mega: undefined },
    { label: "Products", href: "/products", mega: "products" as const },
    { label: "Industries", href: "/industries", mega: undefined },
    { label: "Services", href: "/services", mega: undefined },
    { label: "Quality", href: "/quality-compliance", mega: undefined },
    { label: "Global Presence", href: "/global-presence", mega: undefined },
    { label: "Resources", href: "/resources", mega: undefined },
  ];
}
