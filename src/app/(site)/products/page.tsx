import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import ProductExplorer from "@/components/products/ProductExplorer";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { publicCategories, publicProducts, publicProductCount, getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lead = (await getContent("productsPageContent")).hero?.lead || "Search the LIVE PHARMA product library — listed molecules and materials across APIs, intermediates, excipients and finished formulations. Availability confirmed per enquiry.";
  const m = await pageMeta("/products", { title: "Products", description: lead });
  return { title: m.title, description: m.description, alternates: { canonical: m.canonical || "/products" }, openGraph: m.openGraph, robots: m.robots };
}

export default async function ProductsPage() {
  const categories = await publicCategories();
  const products = await publicProducts();
  const productCount = await publicProductCount();
  const content = await getContent("productsPageContent");
  const hero = content.hero;
  return (
    <>
      <PageHero
        index={hero.index || "03"}
        label={hero.label || "The Product Universe"}
        title={hero.title || "Four categories."}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Products" }]}
      />

      {/* category quick cards */}
      <section className="bg-ivory text-ink">
        <div className="wrap pb-16 pt-14 lg:pb-20">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.05} y={30}>
                <Link
                  href={`/products/${c.slug}`}
                  className="group relative block overflow-hidden border border-ink/15 bg-ivory-soft p-6 transition-all duration-500 hover:border-teal-deep/50 hover:bg-white"
                >
                  <div className="flex items-start justify-between">
                    <span className="tnum text-[11px] font-bold tracking-label text-teal-deep">{c.index}</span>
                    <ArrowUpRight className="h-5 w-5 text-ink/40 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal-deep" strokeWidth={1.75} />
                  </div>
                  <h2 className="mt-8 font-display text-[1.7rem] leading-[1.02] tracking-[-0.01em]">{c.name}</h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink/55">{c.tagline}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* explorer */}
      <section className="relative bg-ink text-ivory">
        <div className="wrap pb-24 pt-16 lg:pb-32 lg:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionMeta index="01" label="Product library" />
              <h2 className="d-3 mt-4 font-display">{content.libraryTitle || "Find a molecule. Or rule it in."}</h2>
            </div>
            <p className="max-w-[380px] text-[13px] leading-relaxed text-silver">
              <span className="font-semibold text-ivory">{productCount}+ entries</span> {content.libraryNote || "across four categories. The list is a selection — if it is not here, ask anyway."}
            </p>
          </div>

          <div className="mt-10">
            <ProductExplorer initialCategory="all" categories={categories} products={products} />
          </div>
        </div>
      </section>

      <PrimaryCTA
        eyebrow={content.cta?.eyebrow || "Not listed?"}
        title={content.cta?.title || "The library is a beginning, *not a boundary.*"}
        body={content.cta?.body || "Send the requirement even if the molecule does not appear above — sourcing is exactly what we do."}
      />
    </>
  );
}
