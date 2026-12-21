"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

export type QualityContent = {
  metaLabel: string;
  headline: string[];
  intro: string;
  disclosureTitle: string;
  disclosure: string;
  pillars: { index: string; title: string; body: string }[];
  steps: { step: string; title: string; body: string }[];
  image: { src: string; alt: string };
  imageBadge: string;
  imageCaption: string;
};

const FALLBACK: QualityContent = {
  metaLabel: "Quality & Compliance",
  headline: ["Trust is built on", "*documents, not claims.*"],
  intro: "In pharmaceutical trade, quality is a paper trail before it is a product. Four pillars describe how LIVE PHARMA holds that line.",
  disclosureTitle: "A note on claims.",
  disclosure:
    "Certificates, registrations and approvals are published only after documentary verification. LIVE PHARMA does not claim certifications on behalf of its supply partners. Specific regulatory or quality documents relevant to your requirement are shared on request as part of the enquiry process.",
  pillars: [
    { index: "01", title: "Qualified sources", body: "We work with manufacturers and authorised suppliers whose documentation supports your regulatory requirements. Source suitability is reviewed against your specification before supply." },
    { index: "02", title: "Grade & pharmacopoeia mapping", body: "Materials are offered against recognised pharmacopoeial standards — IP, BP, USP and equivalents — with corresponding certification and safety documents where available." },
    { index: "03", title: "Documented handling", body: "Every consignment travels with documentation: certificates of analysis linked to batch, safety data sheets, and packing details. Records are shared proactively as part of the supply process." },
    { index: "04", title: "Chain transparency", body: "You know the source, the route and the documents behind every order. When something needs attention, you hear it from us first." },
  ],
  steps: [
    { step: "I", title: "Requirement", body: "Specification, grade, quantity and target market are captured." },
    { step: "II", title: "Source review", body: "Candidate sources are matched against the requirement and documents verified." },
    { step: "III", title: "Proposal", body: "A written offer is issued with documentation scope and commercial terms." },
    { step: "IV", title: "Dispatch & records", body: "The consignment moves with a document pack and stays traceable." },
  ],
  image: { src: "/images/microscope-wide.jpg", alt: "Gloved hand adjusting a microscope in a quality laboratory" },
  imageBadge: "Inspection · Quality laboratory",
  imageCaption: "Every batch has a paper trail.",
};

export default function Quality({ content }: { content?: QualityContent }) {
  const c = { ...FALLBACK, ...(content || {}) } as QualityContent;
  const qualityPillars = c.pillars?.length ? c.pillars : FALLBACK.pillars;
  const qualitySteps = c.steps?.length ? c.steps : FALLBACK.steps;
  const [open, setOpen] = useState(0);

  return (
    <section id="quality" className="relative overflow-hidden bg-ink-950 text-ivory">
      {/* subtle top glow */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[1100px] -translate-x-1/2" style={{ background: "radial-gradient(ellipse at center, rgba(15,166,160,0.22) 0%, rgba(15,166,160,0.07) 42%, transparent 70%)" }} />

      <div className="wrap relative pb-24 pt-24 lg:pb-36 lg:pt-32">
        {/* head */}
        <div className="grid grid-cols-12 items-end gap-6">
          <div className="col-span-12 lg:col-span-8">
            <SectionMeta index="05" label={c.metaLabel} />
            <h2 className="d-1 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
              {(c.headline || FALLBACK.headline).map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
          </div>
          <Reveal className="col-span-12 lg:col-span-4" delay={0.15}>
            <p className="body-copy text-ivory/60">{c.intro}</p>
          </Reveal>
        </div>

        {/* disclosure band */}
        <Reveal className="mt-14 lg:mt-20" y={30}>
          <div className="flex flex-col gap-5 border border-teal-bright/25 bg-teal-ink/20 px-6 py-6 md:flex-row md:items-center md:justify-between lg:px-9">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-teal-bright/40">
                <svg viewBox="0 0 24 24" fill="none" className="h-[18px] w-[18px] text-teal-bright" aria-hidden="true">
                  <path d="M12 3 4.5 6v5.2c0 4.6 3.2 8.3 7.5 9.8 4.3-1.5 7.5-5.2 7.5-9.8V6L12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="m8.8 12.1 2.2 2.2 4.2-4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <p className="max-w-[640px] text-[14px] leading-relaxed text-ivory/78">
                <span className="font-semibold text-ivory">{c.disclosureTitle || "A note on claims."}</span> {c.disclosure}
              </p>
            </div>
            <Link href="/quality-compliance" className="group inline-flex shrink-0 items-center gap-2 text-[12px] font-bold uppercase tracking-label text-teal-bright">
              <span className="link-line pb-1">Quality &amp; compliance</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
            </Link>
          </div>
        </Reveal>

        {/* pillars accordion + visual */}
        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-12 lg:mt-20 lg:gap-x-12">
          <div className="col-span-12 lg:col-span-7">
            <ul className="border-t border-ivory/[0.12]">
              {qualityPillars.map((p, i) => {
                const isOpen = open === i;
                return (
                  <li key={p.index} className="border-b border-ivory/[0.12]">
                    <button
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`pillar-${i}`}
                      className="group flex w-full items-center justify-between gap-6 py-6 text-left lg:py-7"
                    >
                      <span className="flex items-baseline gap-5 lg:gap-8">
                        <span className={cn("tnum text-[12px] font-bold tracking-label transition-colors duration-300", isOpen ? "text-teal-bright" : "text-silver/60")}>
                          {p.index}
                        </span>
                        <span className={cn("font-display text-[clamp(1.6rem,2.6vw,2.5rem)] leading-none tracking-[-0.02em] transition-colors duration-400", isOpen ? "text-ivory" : "text-ivory/55 group-hover:text-ivory/85")}>
                          {p.title}
                        </span>
                      </span>
                      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-expo", isOpen ? "border-teal-bright bg-teal-bright text-ink" : "border-ivory/20 text-ivory/70 group-hover:border-teal-bright group-hover:text-teal-bright")}>
                        {isOpen ? <Minus className="h-4 w-4" strokeWidth={2} /> : <Plus className="h-4 w-4" strokeWidth={2} />}
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`pillar-${i}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1, transition: { height: { duration: 0.55, ease }, opacity: { duration: 0.45, delay: 0.08 } } }}
                          exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.4, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.25 } } }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[560px] pb-8 pl-[calc(12px+1.6rem)] text-[15px] leading-relaxed text-ivory/65 lg:pl-[calc(12px+2.6rem)] lg:pr-16">
                            {p.body}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="col-span-12 lg:col-span-5">
            <div className="relative lg:sticky lg:top-28">
              <div className="group relative aspect-[4/5] overflow-hidden">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  sizes="(min-width:1024px) 40vw, 100vw"
                  className="object-cover transition-transform duration-[1600ms] ease-expo group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-ink-950/20" />
                <div className="absolute left-5 top-5 rounded-full border border-ivory/25 bg-ink/40 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-label text-ivory/85 backdrop-blur-sm">
                  {c.imageBadge || "Inspection · Quality laboratory"}
                </div>
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
                  <p className="font-display text-[1.5rem] italic leading-tight text-ivory">{c.imageCaption || "Every batch has a paper trail."}</p>
                  <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">05</span>
                </div>
              </div>

              {/* process strip */}
              <div className="mt-6 grid grid-cols-4 border-t border-ivory/[0.12]">
                {qualitySteps.map((s) => (
                  <div key={s.step} className="border-r border-ivory/[0.12] px-3 py-4 last:border-r-0">
                    <span className="font-display text-[1.05rem] italic text-teal-bright">{s.step}</span>
                    <p className="mt-1 text-[12px] font-bold uppercase tracking-wider text-ivory/85">{s.title}</p>
                    <p className="mt-1 hidden text-[11.5px] leading-snug text-ivory/50 xl:block">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
