import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/industries", { title: "Industries", description: "Who LIVE PHARMA serves: generic formulators, contract manufacturers, branded and export marketers, distributors, research houses and nutraceutical brands." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/industries" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

type IndustriesContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  note: string;
  items: { slug: string; index: string; name: string; line: string; body: string; image: { src: string; alt: string }; visible: boolean }[];
  crossMeta: { label: string; title: string };
};

export default async function IndustriesPage() {
  const c = await getContent("industriesContent");
  const industries = (c.items || []).filter((i) => i.visible !== false);
  const hero = c.hero;
  return (
    <>
      <PageHero
        index={hero.index}
        label={hero.label}
        title={hero.title}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Industries" }]}
      />

      <section className="bg-ivory text-ink">
        <div className="wrap pb-24 pt-16 lg:pb-32 lg:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionMeta index="01" label="Who we work with" tone="light" />
            <p className="max-w-[440px] text-[14px] leading-relaxed text-ink/55">{c.note}</p>
          </div>

          <div className="mt-12 space-y-0">
            {industries.map((ind, i) => (
              <Reveal
                key={ind.slug}
                as="article"
                className="group relative grid grid-cols-12 items-center gap-x-6 gap-y-6 border-t border-ink/15 py-10 last:border-b lg:gap-x-10 lg:py-12"
                delay={i * 0.04}
                y={36}
              >
                <div className="col-span-12 lg:col-span-1">
                  <span className="tnum text-[12px] font-bold tracking-label text-teal-deep">{ind.index}</span>
                </div>

                <div className="col-span-12 lg:col-span-5">
                  <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.6rem)] leading-[0.98] tracking-[-0.02em] transition-transform duration-700 ease-expo group-hover:translate-x-2">
                    {ind.name}
                  </h2>
                  <p className="mt-2 font-display text-[clamp(1.1rem,1.4vw,1.4rem)] italic text-teal-deep">{ind.line}</p>
                </div>

                <div className="col-span-12 lg:col-span-3">
                  <p className="body-copy text-ink/65">{ind.body}</p>
                </div>

                <div className="col-span-6 sm:col-span-4 lg:col-span-2 lg:col-start-11">
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={ind.image.src}
                      alt={ind.image.alt}
                      fill
                      sizes="(min-width:1024px) 16vw, 40vw"
                      className="object-cover grayscale transition-all duration-[1200ms] ease-expo group-hover:scale-105 group-hover:grayscale-0"
                    />
                  </div>
                </div>

                <Link href="/request-a-quote" className="absolute inset-0" aria-label={`Request a quote — ${ind.name}`} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* cross-links */}
      <section className="bg-ink text-ivory">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-10 py-20 lg:gap-x-10 lg:py-24">
          <div className="col-span-12 lg:col-span-5">
            <SectionMeta index="02" label={c.crossMeta?.label || "Where to next"} />
            <h2 className="d-2 mt-5 font-display">{c.crossMeta?.title || "The portfolio serves every one of them."}</h2>
          </div>
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                { label: "The Product Universe", href: "/products", note: "APIs, intermediates, excipients, formulations" },
                { label: "How we work", href: "/services", note: "Sourcing, supply, documentation" },
                { label: "Quality & Compliance", href: "/quality-compliance", note: "How we hold the line" },
                { label: "Request a Quote", href: "/request-a-quote", note: "Start with a specification" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="group border border-ivory/12 p-6 transition-colors duration-500 hover:border-teal-bright/50 hover:bg-ivory/[0.03]">
                  <span className="flex items-start justify-between gap-4">
                    <span>
                      <span className="block font-display text-[1.5rem] leading-tight text-ivory">{l.label}</span>
                      <span className="mt-1 block text-[12.5px] text-silver">{l.note}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-teal-bright transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.75} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PrimaryCTA />
    </>
  );
}
