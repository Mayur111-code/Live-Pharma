import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import SplitText from "@/components/animations/SplitTextLines";
import ParallaxImage from "@/components/shared/ParallaxImage";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/quality-compliance", { title: "Quality & Compliance", description: "How LIVE PHARMA approaches quality: qualified sources, pharmacopoeia-mapped grades, documented handling and a transparent chain — with claims published only when verified." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/quality-compliance" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

type QualityPageContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  pillarsHead: string[];
  pillars: { index: string; title: string; body: string }[];
  image: { src: string; alt: string };
  imageCaption: string;
  disclosureTitle: string;
  disclosure: string;
  process: {
    metaLabel: string;
    titleBefore: string;
    emphasis: string;
    titleAfter: string;
    steps: { step: string; title: string; body: string }[];
    ctaLabel: string;
    note: string;
  };
  cta: { eyebrow: string; title: string; body: string };
  documents?: { title: string; body?: string; fileUrl?: string; visible: boolean }[];
};

export default async function QualityPage() {
  const c = await getContent("qualityPageContent");
  const hero = c.hero;
  const docs = (c.documents || []).filter((d) => d.visible !== false);
  return (
    <>
      <PageHero
        index={hero.index}
        label={hero.label}
        title={hero.title}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Quality & Compliance" }]}
      />

      {/* statements */}
      <section className="bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12 py-24 lg:gap-x-10 lg:py-32">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="d-2 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
              {c.pillarsHead.map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
            <div className="mt-10 space-y-0">
              {c.pillars.map((p, i) => (
                <Reveal key={p.index} className="grid grid-cols-[64px_1fr] gap-4 border-t border-ink/15 py-7 last:border-b lg:grid-cols-[90px_1fr] lg:py-8" delay={i * 0.05} y={30}>
                  <span className="tnum pt-1 text-[12px] font-bold tracking-label text-teal-deep">{p.index}</span>
                  <div>
                    <h3 className="font-display text-[clamp(1.7rem,2.4vw,2.4rem)] leading-none">{p.title}</h3>
                    <p className="mt-2.5 max-w-[560px] text-[15px] leading-relaxed text-ink/65">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* approved documents — only rendered when the client has supplied real ones */}
            {docs.length > 0 && (
              <div className="mt-14 border-t border-ink/15 pt-8">
                <SectionMeta index="—" label="Approved documents" tone="light" />
                <ul className="mt-6 space-y-3">
                  {docs.map((d) => (
                    <li key={d.title} className="flex items-start justify-between gap-6 border-b border-ink/10 pb-4">
                      <div className="flex items-start gap-3">
                        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-teal-deep" strokeWidth={1.75} />
                        <div>
                          <p className="text-[15px] font-semibold text-ink">{d.title}</p>
                          {d.body && <p className="mt-1 text-[13px] leading-relaxed text-ink/55">{d.body}</p>}
                        </div>
                      </div>
                      {d.fileUrl && (
                        <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" className="link-line shrink-0 text-[11.5px] font-bold uppercase tracking-label text-teal-deep">
                          View
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <div className="lg:sticky lg:top-28">
              <ParallaxImage
                src={c.image.src}
                alt={c.image.alt}
                className="aspect-[3/4] w-full"
                sizes="(min-width:1024px) 32vw, 90vw"
                strength={8}
                caption={c.imageCaption}
              />

              <div className="mt-6 border border-teal-deep/30 bg-teal-deep/[0.06] p-6">
                <p className="eyebrow text-teal-deep">{c.disclosureTitle}</p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink/72">{c.disclosure}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* process band */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div className="absolute inset-0 opacity-[0.18]" aria-hidden="true">
          <Image src="/images/glassware-dark.jpg" alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
        </div>
        <div className="wrap relative py-24 lg:py-32">
          <SectionMeta index="02" label={c.process.metaLabel} />
          <h2 className="d-2 mt-5 max-w-[760px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
            {c.process.titleBefore} <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">{c.process.emphasis}</span> {c.process.titleAfter}
          </h2>

          <ol className="mt-14 grid grid-cols-1 border-t border-ivory/[0.12] sm:grid-cols-2 lg:grid-cols-4">
            {c.process.steps.map((s, i) => (
              <Reveal key={s.step} as="li" className="relative border-b border-ivory/[0.12] p-7 lg:border-b-0 lg:border-r lg:last:border-r-0" delay={i * 0.07} y={36}>
                <span className="font-display text-[2.6rem] italic leading-none text-teal-bright">{s.step}</span>
                <h3 className="mt-4 font-display text-[1.7rem] leading-none">{s.title}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-ivory/62">{s.body}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-12 flex flex-wrap items-center gap-6" delay={0.15}>
            <Link href="/request-a-quote" className="btn btn-teal">
              <span className="btn-label">{c.process.ctaLabel || "Put it to the test"}</span>
              <span className="btn-label-ghost" aria-hidden="true">{c.process.ctaLabel || "Put it to the test"}</span>
              <span className="btn-arrow">
                <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
            </Link>
            <p className="max-w-[420px] text-[13px] leading-relaxed text-silver">{c.process.note}</p>
          </Reveal>
        </div>
      </section>

      <PrimaryCTA eyebrow={c.cta.eyebrow} title={c.cta.title} body={c.cta.body} />
    </>
  );
}
