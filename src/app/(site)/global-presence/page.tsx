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
  const m = await pageMeta("/global-presence", { title: "Global Presence", description: "LIVE PHARMA operates from India and is structured to serve international pharmaceutical buyers. Destination markets are confirmed per enquiry." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/global-presence" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

type GlobalPageContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  introMeta: { label: string; title: string };
  introBody: string;
  image: { src: string; alt: string };
  imageCaption: string;
  rows: { eyebrow: string; title: string; body: string }[];
  cta: { eyebrow: string; title: string; body: string };
  markets?: { country: string; note?: string; visible: boolean }[];
};

export default async function GlobalPresencePage() {
  const c = await getContent("globalPageContent");
  const hero = c.hero;
  const markets = (c.markets || []).filter((m) => m.visible !== false);
  return (
    <>
      <PageHero
        index={hero.index}
        label={hero.label}
        title={hero.title}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Global Presence" }]}
      />

      <section className="bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12 py-24 lg:gap-x-10 lg:py-32">
          <div className="col-span-12 lg:col-span-5">
            <SectionMeta index="01" label={c.introMeta.label} tone="light" />
            <h2 className="d-2 mt-5 font-display">{c.introMeta.title}</h2>
            <Reveal className="mt-6 max-w-[440px]" delay={0.1}>
              <p className="body-copy text-ink/65">{c.introBody}</p>
            </Reveal>
            <div className="relative mt-10 aspect-[4/3] overflow-hidden">
              <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 text-[10.5px] font-bold uppercase tracking-label text-ivory/85">{c.imageCaption}</p>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <div className="border-t border-ink/15">
              {c.rows.map((r) => (
                <div key={r.eyebrow} className="grid grid-cols-12 gap-4 border-b border-ink/15 py-8">
                  <div className="col-span-3">
                    <span className="eyebrow text-teal-deep">{r.eyebrow}</span>
                  </div>
                  <div className="col-span-9">
                    <h3 className="font-display text-[2.6rem] leading-none">{r.title}</h3>
                    <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-ink/65">{r.body}</p>
                  </div>
                </div>
              ))}

              {markets.length > 0 && (
                <div className="grid grid-cols-12 gap-4 border-b border-ink/15 py-8">
                  <div className="col-span-3">
                    <span className="eyebrow text-teal-deep">Verified markets</span>
                  </div>
                  <div className="col-span-9">
                    <ul className="divide-y divide-ink/10">
                      {markets.map((m) => (
                        <li key={m.country} className="flex items-baseline justify-between gap-6 py-3">
                          <span className="font-display text-[1.5rem] leading-none">{m.country}</span>
                          {m.note && <span className="max-w-[300px] text-right text-[13px] text-ink/55">{m.note}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <Reveal className="mt-10 flex flex-wrap gap-4" delay={0.12}>
              <Link href="/request-a-quote" className="btn btn-dark !h-[52px] !px-7">
                <span className="btn-label">Check your destination</span>
                <span className="btn-label-ghost" aria-hidden="true">Check your destination</span>
                <span className="btn-arrow">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </span>
              </Link>
              <Link href="/contact" className="inline-flex h-[52px] items-center rounded-full border border-ink/25 px-7 text-[12px] font-bold uppercase tracking-label text-ink transition-colors hover:border-teal-deep hover:text-teal-deep">
                Talk to the desk
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <PrimaryCTA eyebrow={c.cta.eyebrow} title={c.cta.title} body={c.cta.body} />
    </>
  );
}
