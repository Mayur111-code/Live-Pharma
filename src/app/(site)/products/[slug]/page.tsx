import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import ProductEnquiryForm from "@/components/forms/ProductEnquiryForm";
import ProductExplorer from "@/components/products/ProductExplorer";
import ParallaxImage from "@/components/shared/ParallaxImage";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { publicCategories, publicProducts } from "@/lib/cms/public";
import type { CategorySlug } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await publicCategories();
  const c = categories.find((x) => x.slug === slug);
  if (!c) return { title: "Products" };
  return {
    title: c.name,
    description: `${c.summary} Explore LIVE PHARMA's ${c.display} range — availability confirmed per enquiry against qualified sources.`,
    alternates: { canonical: `/products/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await publicCategories();
  const c = categories.find((x) => x.slug === slug);
  if (!c) notFound();

  const products = await publicProducts();
  const list = products.filter((p) => p.category === c.slug);
  const others = categories.filter((x) => x.slug !== c.slug);
  const category = c.slug as CategorySlug;

  return (
    <>
      <PageHero
        index={c.index}
        label={c.code}
        title={c.slug === "finished-formulations" ? "Finished" : c.display}
        italic={c.slug === "finished-formulations" ? "Formulations." : undefined}
        lead={c.summary}
        image={{ src: c.image, alt: c.imageAlt }}
        crumbs={[{ label: "Products", href: "/products" }, { label: c.display }]}
      />

      {/* description + facts */}
      <section className="bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14 py-24 lg:gap-x-10 lg:py-32">
          <div className="col-span-12 lg:col-span-6">
            <SectionMeta index="01" label="The category" tone="light" />
            <h2 className="d-2 mt-5 font-display">{c.tagline}</h2>
            <div className="mt-7 space-y-5">
              {c.description.map((p) => (
                <Reveal key={p} className="body-copy max-w-[540px] text-ink/68" y={24}>
                  {p}
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-10" delay={0.1}>
              <p className="eyebrow text-ink/45">Indicative examples</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.examples.map((e) => (
                  <Link
                    key={e}
                    href={`/request-a-quote?product=${encodeURIComponent(e)}&category=${c.slug}`}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-4 py-2 text-[13px] font-semibold text-ink/80 transition-all duration-300 hover:border-teal-deep hover:bg-teal-deep hover:text-ivory"
                  >
                    {e}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-300 group-hover:opacity-100" strokeWidth={2} />
                  </Link>
                ))}
              </div>
              <p className="mt-4 text-[12.5px] text-ink/45">Examples only — the full range within this category is broader. Ask for what you need.</p>
            </Reveal>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <div className="relative aspect-[4/5] overflow-hidden">
              <ParallaxImage src={c.image} alt={c.imageAlt} className="h-full w-full" sizes="(min-width:1024px) 40vw, 100vw" strength={7} caption={c.code} />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="border-t border-ink/15 pt-4">
                <p className="eyebrow text-ink/45">Families</p>
                <ul className="mt-3 space-y-1.5">
                  {c.families.map((f) => (
                    <li key={f} className="text-[13.5px] font-semibold text-ink/80">{f}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-ink/15 pt-4">
                <p className="eyebrow text-ink/45">What we attend to</p>
                <ul className="mt-3 space-y-1.5">
                  {c.notes.map((n) => (
                    <li key={n} className="flex items-start gap-2 text-[13.5px] font-semibold text-ink/80">
                      <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-teal-deep" />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* library */}
      <section className="relative bg-ink text-ivory">
        <div className="wrap pb-24 pt-16 lg:pb-32 lg:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionMeta index="02" label={`${c.display} library`} />
              <h2 className="d-3 mt-4 font-display">{list.length} entries, and counting.</h2>
            </div>
            <p className="max-w-[380px] text-[13px] leading-relaxed text-silver">
              Click any product to start a quote with the form pre-filled. Availability is confirmed per enquiry.
            </p>
          </div>
          <div className="mt-10">
            <ProductExplorer initialCategory={category} showHeroCounts={false} categories={categories} products={products} />
          </div>
        </div>
      </section>

      {/* product enquiry */}
      <section id="enquire" className="scroll-mt-24 bg-ink-950 text-ivory">
        <div className="wrap border-t border-ivory/[0.08] py-16 lg:py-24">
          <div className="grid grid-cols-12 gap-x-6 gap-y-12 lg:gap-x-14">
            <div className="col-span-12 lg:col-span-4">
              <SectionMeta index="03" label="Product enquiry" />
              <h2 className="d-3 mt-4 font-display">A question about a <span className="italic text-teal-bright">specific grade?</span></h2>
              <p className="lead mt-5 max-w-[420px] text-ivory/65">
                Availability, typical documentation, packing or lead time for a single product — ask here and our desk will reply directly.
              </p>
              <p className="mt-5 text-[13px] leading-relaxed text-ivory/45">
                Need commercial terms across several products? That is the <a href="/request-a-quote" className="link-line text-ivory/80">quote desk</a>.
              </p>
            </div>
            <div className="col-span-12 lg:col-span-8">
              <Suspense fallback={<div className="h-[420px]" aria-hidden="true" />}>
                <ProductEnquiryForm category={c} products={list} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* other categories */}
      <section className="bg-ink-950 text-ivory">
        <div className="wrap border-t border-ivory/[0.08] py-16 lg:py-20">
          <p className="eyebrow text-silver">Continue through the universe</p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {others.map((o) => (
              <Link key={o.slug} href={`/products/${o.slug}`} className="group relative flex h-[180px] items-end overflow-hidden">
                <Image src={o.image} alt={o.imageAlt} fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/30 to-transparent" />
                <div className="relative flex w-full items-end justify-between p-5">
                  <span>
                    <span className="tnum block text-[10.5px] font-bold tracking-label text-teal-bright">{o.index}</span>
                    <span className="mt-1 block font-display text-[1.5rem] leading-tight text-ivory">{o.display}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-ivory/70 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-bright" strokeWidth={1.75} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PrimaryCTA
        eyebrow={`Enquiry — ${c.display}`}
        title={`Need ${c.display.toLowerCase()} *at your specification?*`}
        body="Send the grade, quantity and destination. We will respond with sources, documents and terms."
      />
    </>
  );
}
