import type { Metadata } from "next";
import Hero, { type HeroContent } from "@/components/hero/Hero";
import Introduction, { type IntroContent } from "@/components/sections/Introduction";
import Expertise, { type ExpertiseContent } from "@/components/sections/Expertise";
import ProductUniverse, { type UniverseContent } from "@/components/sections/ProductUniverse";
import Capabilities, { type CapabilitiesContent } from "@/components/sections/Capabilities";
import Quality, { type QualityContent } from "@/components/sections/Quality";
import MarqueeBand from "@/components/sections/MarqueeBand";
import GlobalConnectivity, { type GlobalContent } from "@/components/sections/GlobalConnectivity";
import FinalCTA, { type FinalCtaContent } from "@/components/sections/FinalCTA";
import JsonLd from "@/components/shared/JsonLd";
import { getContent, siteSettings, contactSettings, seoSettings, publicCategories, siteUrl, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await seoSettings();
  const site = await siteSettings();
  const baseTitle = seo.defaultTitle || `${site.name || "LIVE PHARMA"} — Advancing Pharmaceutical Connections`;
  const baseDesc = seo.defaultDescription || site.description;
  const m = await pageMeta("/", { title: baseTitle, description: baseDesc });
  return {
    title: { absolute: m.title },
    description: m.description,
    alternates: { canonical: m.canonical || "/" },
    openGraph: {
      title: m.openGraph.title,
      description: m.openGraph.description,
      images: m.openGraph.images || (seo.defaultOgImage ? [{ url: seo.defaultOgImage }] : undefined),
    },
    ...(m.robots ? { robots: m.robots } : {}),
  };
}

type SectionRow = { id: string; label: string; visible: boolean };

export default async function HomePage() {
  const categories = await publicCategories();
  const site = await siteSettings();
  const contact = await contactSettings();
  const sections = await getContent("homeSections");
  const rows = (Array.isArray(sections) ? sections : []).filter((s) => s.visible !== false);

  const hero = await getContent("homeHero");
  const intro = await getContent("homeIntroduction");
  const expertise = await getContent("homeExpertise");
  const universe = await getContent("homeUniverse");
  const capabilities = await getContent("homeCapabilities");
  const quality = await getContent("homeQuality");
  const global = await getContent("homeGlobal");
  const finalCta = await getContent("homeFinalCta");

  // Default order if admin has not set any
  const order = rows.length
    ? rows
    : [
        { id: "hero", label: "Hero", visible: true },
        { id: "introduction", label: "Brand introduction", visible: true },
        { id: "expertise", label: "Pharmaceutical expertise", visible: true },
        { id: "universe", label: "Product universe", visible: true },
        { id: "capabilities", label: "Our capabilities", visible: true },
        { id: "quality", label: "Quality & compliance", visible: true },
        { id: "marquee", label: "Marquee band", visible: true },
        { id: "global", label: "Global connectivity", visible: true },
        { id: "finalCta", label: "Final CTA", visible: true },
      ];

  const render: Record<string, React.ReactNode> = {
    hero: <Hero key="hero" content={hero} categories={categories} />,
    introduction: <Introduction key="introduction" content={intro} />,
    expertise: <Expertise key="expertise" content={expertise} />,
    universe: <ProductUniverse key="universe" categories={categories} content={universe} />,
    capabilities: <Capabilities key="capabilities" content={capabilities} />,
    quality: <Quality key="quality" content={quality} />,
    marquee: <MarqueeBand key="marquee" />,
    global: <GlobalConnectivity key="global" content={global} />,
    finalCta: <FinalCTA key="finalCta" content={finalCta} />,
  };

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: site.name || "LIVE PHARMA",
          url: siteUrl(),
          description: site.description,
          slogan: site.tagline,
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            email: contact.salesEmail || contact.email,
            areaServed: ["IN", "Worldwide"],
            availableLanguage: ["English"],
          },
        }}
      />
      {order.map((s) => render[s.id] ?? null)}
    </>
  );
}
