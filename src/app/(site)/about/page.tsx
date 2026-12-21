import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import ParallaxImage from "@/components/shared/ParallaxImage";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/about", { title: "About", description: "LIVE PHARMA is a pharmaceutical trading and distribution company connecting global buyers with qualified sources for APIs, intermediates, excipients and finished formulations." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/about" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

type AboutContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  who: {
    metaLabel: string;
    headline: string[];
    lead: string;
    paragraphs: string[];
    image: { src: string; alt: string };
    imageCaption: string;
    cardEyebrow: string;
    cardLine: string;
  };
  values: { metaLabel: string; titleLine1: string; titleLine2: string; items: { index: string; title: string; body: string }[] };
  process: {
    metaLabel: string;
    title: string;
    body: string;
    image: { src: string; alt: string };
    milestones: { step: string; title: string; body: string }[];
  };
  cta: { eyebrow: string; title: string; body: string };
};

export default async function AboutPage() {
  const c = await getContent("aboutContent");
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
        crumbs={[{ label: "About" }]}
      />

      {/* narrative */}
      <section className="relative bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14 py-24 lg:gap-x-10 lg:py-36">
          <div className="col-span-12 lg:col-span-7">
            <SectionMeta index="01" label={c.who.metaLabel} tone="light" />
            <h2 className="d-2 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
              {c.who.headline.map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
            <Reveal className="mt-9 max-w-[600px]" delay={0.1}>
              <p className="lead text-ink/78">{c.who.lead}</p>
              {c.who.paragraphs.map((p) => (
                <p key={p} className="body-copy mt-5 text-ink/62">
                  {p}
                </p>
              ))}
            </Reveal>
            <Reveal className="mt-9 flex flex-wrap gap-4" delay={0.16}>
              <Link href="/products" className="btn btn-dark !h-[52px] !px-7">
                <span className="btn-label">Explore products</span>
                <span className="btn-label-ghost" aria-hidden="true">Explore products</span>
                <span className="btn-arrow">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </span>
              </Link>
              <Link href="/quality-compliance" className="inline-flex h-[52px] items-center gap-2 rounded-full border border-ink/25 px-7 text-[12px] font-bold uppercase tracking-label text-ink transition-colors hover:border-teal-deep hover:text-teal-deep">
                Quality &amp; compliance
              </Link>
            </Reveal>
          </div>

          <div className="col-span-12 lg:col-span-5">
            <div className="relative ml-auto max-w-[440px] lg:pt-16">
              <ParallaxImage
                src={c.who.image.src}
                alt={c.who.image.alt}
                className="aspect-[4/5] w-full"
                sizes="(min-width:1024px) 36vw, 90vw"
                strength={8}
                caption={c.who.imageCaption}
              />
              <div className="absolute -left-6 bottom-10 w-[220px] bg-ink p-5 text-ivory sm:-left-10">
                <p className="eyebrow text-teal-bright">{c.who.cardEyebrow}</p>
                <p className="mt-2 font-display text-[1.6rem] leading-tight">{c.who.cardLine}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* values */}
      <section className="relative bg-ink text-ivory">
        <div className="wrap py-24 lg:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionMeta index="02" label={c.values.metaLabel} />
              <h2 className="d-2 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
                {c.values.titleLine1}
                <br />
                <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">{c.values.titleLine2}</span>
              </h2>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-1 border-t border-ivory/[0.12] lg:grid-cols-3">
            {c.values.items.map((v, i) => (
              <Reveal key={v.index} className="border-b border-ivory/[0.12] p-8 lg:border-r lg:border-b-0 lg:p-10 lg:last:border-r-0" delay={i * 0.08} y={40}>
                <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{v.index}</span>
                <h3 className="mt-4 font-display text-[clamp(1.7rem,2.2vw,2.2rem)] leading-[1.05]">{v.title}</h3>
                <p className="body-copy mt-4 text-ivory/65">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* how we work */}
      <section className="relative overflow-hidden bg-ink-950 text-ivory">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12 py-24 lg:gap-x-10 lg:py-32">
          <div className="col-span-12 lg:col-span-5">
            <SectionMeta index="03" label={c.process.metaLabel} />
            <h2 className="d-2 mt-6 font-display">{c.process.title}</h2>
            <Reveal className="mt-7 max-w-[420px]" delay={0.1}>
              <p className="body-copy text-ivory/65">{c.process.body}</p>
            </Reveal>
            <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden lg:block">
              <ParallaxImage src={c.process.image.src} alt={c.process.image.alt} className="h-full w-full" sizes="40vw" strength={6} />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-7">
            <ol className="border-t border-ivory/[0.12]">
              {c.process.milestones.map((m, i) => (
                <Reveal key={m.step} as="li" className="group grid grid-cols-[80px_1fr] items-baseline gap-4 border-b border-ivory/[0.12] py-7 transition-colors duration-500 hover:bg-ivory/[0.03] lg:grid-cols-[110px_1fr] lg:py-9 lg:pl-4" delay={i * 0.06} y={30}>
                  <span className="font-display text-[1.9rem] italic text-teal-bright">{m.step}</span>
                  <span>
                    <h3 className="font-display text-[clamp(1.8rem,2.6vw,2.6rem)] leading-none transition-transform duration-500 ease-expo group-hover:translate-x-2">{m.title}</h3>
                    <p className="mt-2.5 max-w-[520px] text-[15px] leading-relaxed text-ivory/62">{m.body}</p>
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <PrimaryCTA eyebrow={c.cta.eyebrow} title={c.cta.title} body={c.cta.body} />
    </>
  );
}
