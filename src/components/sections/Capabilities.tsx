"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { cn } from "@/lib/utils";

export type CapabilityItem = {
  index: string;
  title: string;
  summary: string;
  body: string;
  points: string[];
  image: { src: string; alt: string };
  href: string;
  linkLabel?: string;
};
export type CapabilitiesContent = {
  metaLabel: string;
  headline: [string, string] | string[];
  intro: string;
  items: CapabilityItem[];
};

const FALLBACK: CapabilitiesContent = {
  metaLabel: "Our Capabilities",
  headline: ["Built around the", "*enquiry*, not the catalogue."],
  intro:
    "Four capabilities cover the full arc of a requirement — from the first specification to the consignment that arrives with its records.",
  items: [
    { index: "01", title: "Global Sourcing", summary: "Qualified sources, matched to your specification.", body: "We scan a network of manufacturers and authorised suppliers to shortlist sources that meet your pharmacopoeia, impurity profile and documentation needs. Selection is driven by your dossier — not by what happens to be available.", points: ["Specification-led shortlisting", "Multi-source qualification", "Route & dossier alignment"], image: { src: "/images/glassware-dark.jpg", alt: "Glassware silhouetted against a dramatic dark background" }, href: "/services#global-sourcing", linkLabel: "How we source" },
    { index: "02", title: "Supply & Distribution", summary: "From source to site, without surprises.", body: "Movement is planned around your production calendar, with careful attention to packaging, stability and transit conditions. You see status at every step — dispatch, documents, arrival.", points: ["Packaging & handling plans", "Transit documentation", "Milestone visibility"], image: { src: "/images/warehouse-aisle.jpg", alt: "Wide warehouse aisle between racks of wrapped pallets" }, href: "/services#supply-distribution", linkLabel: "Supply & distribution" },
    { index: "03", title: "Bulk Enquiries", summary: "Volume conversations, answered seriously.", body: "Large or repeat requirements get structured handling: requirement intake, source verification and a commercial proposal mapped to your schedule and category mix.", points: ["Requirement intake & review", "Volume-based proposals", "Repeat-order coordination"], image: { src: "/images/scientist-pipette.jpg", alt: "Analyst pipetting samples at a cleanroom bench" }, href: "/services#bulk-enquiries", linkLabel: "Bulk enquiries" },
    { index: "04", title: "Documentation Support", summary: "The paperwork is part of the product.", body: "COA, MSDS and other supporting documents are compiled and shared as part of the supply process, so your quality and regulatory teams are never chasing paperwork after the fact.", points: ["COA & MSDS packs", "Batch-linked documents", "Enquiry-stage document sharing"], image: { src: "/images/tubes-blue.jpg", alt: "Rack of analytical sample tubes on a blue-lit instrument" }, href: "/services#documentation-support", linkLabel: "Documentation support" },
  ],
};

/**
 * Asymmetric capability index — intentionally NOT four identical cards.
 * Row 1: statement + feature panel (01)
 * Row 2: three staggered entries with different treatments (02, 03, 04)
 */
export default function Capabilities({ content }: { content?: CapabilitiesContent }) {
  const c = { ...FALLBACK, ...(content || {}) } as CapabilitiesContent;
  const items = c.items?.length >= 4 ? c.items : FALLBACK.items;
  const [c1, c2, c3, c4] = items;

  return (
    <section id="capabilities" className="relative overflow-hidden bg-ink text-ivory">
      {/* ghost label */}
      <span aria-hidden="true" className="pointer-events-none absolute -left-8 top-24 select-none font-display text-[26vw] leading-none text-ivory/[0.035]">
        04
      </span>

      <div className="wrap relative pb-24 pt-24 lg:pb-36 lg:pt-32">
        {/* head */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-7">
            <SectionMeta index="04" label={c.metaLabel} />
            <h2 className="d-1 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
              {(c.headline || FALLBACK.headline).map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
          </div>
          <Reveal className="col-span-12 self-end lg:col-span-4 lg:col-start-9" delay={0.15}>
            <p className="body-copy text-ivory/60">{c.intro}</p>
          </Reveal>
        </div>

        {/* ------------------------- Feature: Global Sourcing ------------------------- */}
        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-8 border-t border-ivory/[0.12] pt-10 lg:mt-24 lg:gap-x-10 lg:pt-14">
          <Reveal className="col-span-12 lg:col-span-4" y={54}>
            <div className="flex items-center gap-3">
              <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{c1.index}</span>
              <span className="h-px w-8 bg-ivory/30" />
            </div>
            <h3 className="d-3 mt-4 font-display">{c1.title}</h3>
            <p className="mt-2 font-display text-[1.35rem] italic text-teal-bright">{c1.summary}</p>
            <p className="body-copy mt-5 text-ivory/65">{c1.body}</p>
            <ul className="mt-6 space-y-2.5">
              {c1.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[13.5px] font-semibold text-ivory/80">
                  <span className="h-1 w-1 rounded-full bg-teal-bright" />
                  {p}
                </li>
              ))}
            </ul>
            <Link href={c1.href} className="group mt-8 inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-label text-teal-bright">
              <span className="link-line pb-1">{c1.linkLabel || "How we source"}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
            </Link>
          </Reveal>

          <Reveal className="col-span-12 lg:col-span-7 lg:col-start-6" y={54} delay={0.1}>
            <div className="group relative aspect-[16/10] overflow-hidden">
              <Image
                src={c1.image.src}
                alt={c1.image.alt}
                fill
                sizes="(min-width:1024px) 56vw, 100vw"
                className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.045]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-bright" />
                <span className="text-[10.5px] font-bold uppercase tracking-label text-ivory/85">Analytical reference · Sourcing intelligence</span>
              </div>
              <span className="absolute right-5 top-5 rounded-full border border-ivory/25 bg-ink/35 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-label text-ivory/85 backdrop-blur-sm">
                Capability 01
              </span>
            </div>
          </Reveal>
        </div>

        {/* ------------------------- Rows 02–04: staggered editorial entries ------------------------- */}
        <div className="mt-20 grid grid-cols-12 gap-x-6 gap-y-16 lg:mt-28 lg:gap-x-10">
          {/* 02 — text only, narrow, right-aligned */}
          <Reveal className="col-span-12 sm:col-span-8 sm:col-start-1 lg:col-span-4 lg:col-start-1" y={50}>
            <div className="h-full border-t border-ivory/[0.12] pt-6">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-[2rem] leading-none">{c2.title}</h3>
                <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{c2.index}</span>
              </div>
              <p className="mt-3 font-display text-[1.2rem] italic text-ivory/85">{c2.summary}</p>
              <p className="body-copy mt-4 text-ivory/60">{c2.body}</p>
              <ul className="mt-5 space-y-2">
                {c2.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-[13px] font-semibold text-ivory/75">
                    <span className="h-px w-4 bg-teal-bright/70" />
                    {p}
                  </li>
                ))}
              </ul>
              <Link href={c2.href} className="group mt-7 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-label text-teal-bright">
                <span className="link-line pb-1">{c2.linkLabel || "Supply & distribution"}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
              </Link>
            </div>
          </Reveal>

          {/* 03 — tall image + overlay text, offset downward */}
          <Reveal className="col-span-12 sm:col-span-8 lg:col-span-4 lg:col-start-5 lg:mt-16" y={60} delay={0.08}>
            <div className="group relative aspect-[3/4] overflow-hidden">
              <Image
                src={c3.image.src}
                alt={c3.image.alt}
                fill
                sizes="(min-width:1024px) 32vw, 100vw"
                className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/20 to-ink-950/10" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-[2rem] leading-none text-ivory">{c3.title}</h3>
                  <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{c3.index}</span>
                </div>
                <p className="mt-2 font-display text-[1.15rem] italic text-ivory/85">{c3.summary}</p>
                <p className="mt-3 max-h-0 overflow-hidden text-[13.5px] leading-relaxed text-ivory/70 opacity-0 transition-all duration-700 ease-expo group-hover:max-h-[160px] group-hover:opacity-100">
                  {c3.body}
                </p>
                <Link href={c3.href} className="group/link mt-4 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-label text-teal-bright">
                  <span className="link-line pb-1">{c3.linkLabel || "Bulk enquiries"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover/link:-translate-y-1 group-hover/link:translate-x-1" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* 04 — wide horizontal plate with document motif */}
          <Reveal className="col-span-12 lg:col-span-4 lg:col-start-9 lg:mt-32" y={50} delay={0.16}>
            <div className="h-full border-t border-ivory/[0.12] pt-6">
              <div className="flex items-baseline justify-between">
                <header className="flex items-center gap-3">
                  <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{c4.index}</span>
                  <h3 className="font-display text-[2rem] leading-none">{c4.title}</h3>
                </header>
              </div>
              <p className="mt-3 font-display text-[1.2rem] italic text-ivory/85">{c4.summary}</p>
              <p className="body-copy mt-4 text-ivory/60">{c4.body}</p>

              {/* stylised document stack (decorative, not a claimed certificate) */}
              <div className="relative mt-7 h-[150px]" aria-hidden="true">
                <div className="absolute left-0 top-3 h-[132px] w-[104px] rotate-[-5deg] border border-ivory/15 bg-ink-850" />
                <div className="absolute left-10 top-1 h-[136px] w-[104px] rotate-[-1.5deg] border border-ivory/20 bg-ink-800 p-3.5">
                  <div className="h-1.5 w-10 bg-teal-bright/80" />
                  <div className="mt-2.5 h-px w-full bg-ivory/20" />
                  <div className="mt-2 h-px w-4/5 bg-ivory/15" />
                  <div className="mt-2 h-px w-full bg-ivory/15" />
                  <div className="mt-2 h-px w-3/5 bg-ivory/15" />
                  <div className="mt-4 h-px w-full bg-ivory/20" />
                  <div className="mt-2 h-px w-2/3 bg-ivory/15" />
                  <div className="mt-5 flex justify-end">
                    <div className="h-5 w-5 rounded-full border border-teal-bright/70" />
                  </div>
                </div>
                <div className="absolute left-[86px] top-6 h-[120px] w-[92px] rotate-[3deg] border border-ivory/15 bg-ink-850 p-3">
                  <div className="h-1 w-8 bg-ivory/40" />
                  <div className="mt-2 h-px w-full bg-ivory/15" />
                  <div className="mt-1.5 h-px w-4/5 bg-ivory/15" />
                  <div className="mt-1.5 h-px w-full bg-ivory/15" />
                </div>
                <span className="absolute bottom-0 right-0 text-[10px] font-bold uppercase tracking-label text-silver">COA · MSDS · Batch records</span>
              </div>

              <Link href={c4.href} className="group mt-8 inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-label text-teal-bright">
                <span className="link-line pb-1">{c4.linkLabel || "Documentation support"}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
