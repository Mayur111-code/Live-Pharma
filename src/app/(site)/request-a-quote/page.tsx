import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import QuoteForm from "@/components/forms/QuoteForm";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, contactSettings, publicCategories, publicProducts, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/request-a-quote", { title: "Request a Quote", description: "Request a quotation from LIVE PHARMA — share the product, pharmacopoeia, quantity and destination. Every enquiry is reviewed against its specification." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/request-a-quote" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

export default async function RequestQuotePage() {
  const site = { contact: await contactSettings() };
  const categories = await publicCategories();
  const products = await publicProducts();
  const content = await getContent("quotePageContent");
  const steps = content.steps?.length
    ? content.steps
    : [
        { t: "You send the specification", d: "Product, grade or pharmacopoeia, quantity and destination — through the form." },
        { t: "We review and verify sources", d: "Candidate sources are checked against your requirement and documents." },
        { t: "You receive a considered proposal", d: "Commercial terms with the documentation scope stated plainly." },
      ];
  const hero = content.hero;
  return (
    <>
      {/* hero band */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero?.backgroundImage?.src || "/images/vials-row.jpg"} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
        </div>
        <div className="wrap relative pb-14 pt-[calc(var(--header-h)+80px)] lg:pb-16 lg:pt-[calc(var(--header-h)+100px)]">
          <SectionMeta index={hero?.index || "07"} label={hero?.label || "Request a Quote"} />
          <h1 className="d-1 mt-6 max-w-[1000px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
            {hero?.titleBefore || "Start with a"}{" "}
            <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">{hero?.emphasis || "specification."}</span>
          </h1>
          <p className="lead mt-6 max-w-[560px] text-ivory/70">
            {hero?.lead ||
              "The form below captures everything a sourcing desk needs to respond properly. It takes about two minutes — and it is time well spent."}
          </p>
        </div>
      </section>

      <section className="bg-ink-950 text-ivory">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14 pb-24 pt-14 lg:gap-x-14 lg:pb-32 lg:pt-16">
          {/* form */}
          <div className="col-span-12 lg:col-span-8">
            <Suspense fallback={<div className="h-[400px]" aria-hidden="true" />}>
              <QuoteForm categories={categories} products={products} salesEmail={site.contact.salesEmail} />
            </Suspense>
          </div>

          {/* sidebar */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-28">
              <div className="border border-ivory/[0.1] bg-ink-850/60 p-7">
                <p className="eyebrow text-teal-bright">What happens next</p>
                <ol className="mt-6 space-y-6">
                  {steps.map((s, i) => (
                    <li key={s.t} className="flex gap-4">
                      <span className="tnum mt-0.5 text-[11px] font-bold tracking-label text-teal-bright">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="block text-[14.5px] font-semibold text-ivory">{s.t}</span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-ivory/60">{s.d}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border border-ivory/[0.1] p-7">
                <p className="eyebrow text-silver">Prefer email?</p>
                <a href={`mailto:${site.contact.salesEmail}`} className="link-line mt-3 text-[16px] font-semibold text-ivory">{site.contact.salesEmail}</a>
                <p className="mt-3 text-[13px] leading-relaxed text-ivory/55">
                  Include the same details — product, pharmacopoeia, quantity and destination — and we will route it the same way.
                </p>
              </div>

              <div className="border border-ivory/[0.1] p-7">
                <p className="eyebrow text-silver">Not sure what to ask for?</p>
                <p className="mt-3 text-[13px] leading-relaxed text-ivory/55">
                  Browse the product library for indicative families, grades and molecules before you write.
                </p>
                <Link href="/products" className="link-line mt-4 inline-flex text-[12px] font-bold uppercase tracking-label text-teal-bright">
                  Search the library →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
