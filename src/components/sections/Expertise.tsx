"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { cn } from "@/lib/utils";

export type ExpertiseContent = {
  metaLabel: string;
  headline: string[];
  disciplines: { index: string; title: string; body: string }[];
  railLabel: string;
  railRight: string;
  image: { src: string; alt: string };
};

const FALLBACK: ExpertiseContent = {
  metaLabel: "Pharmaceutical Expertise",
  headline: ["Between molecule", "*and medicine,*", "there is a discipline."],
  disciplines: [
    { index: "01", title: "We read the requirement", body: "Every engagement begins as a document — specification, pharmacopoeia, target market, quantity and pack. We read it the way your regulatory team would." },
    { index: "02", title: "We qualify the source", body: "Candidate manufacturers are checked against the documents they can actually produce, not the claims they make. Only then does a source enter a proposal." },
    { index: "03", title: "We move it with its records", body: "Packaging, paperwork and transit are planned together. The certificate of analysis and the consignment travel as one parcel." },
  ],
  railLabel: "Cleanroom · Isolator suite",
  railRight: "Scroll to expand",
  image: { src: "/images/hero-cleanroom.jpg", alt: "Operators in full cleanroom gear working inside a sterile isolator suite" },
};

export default function Expertise({ content }: { content?: ExpertiseContent }) {
  const c = { ...FALLBACK, ...(content || {}) } as ExpertiseContent;
  const disciplines = c.disciplines?.length ? c.disciplines : FALLBACK.disciplines;
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  const statementRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage) return;
      if (prefersReducedMotion()) return;
      if (window.matchMedia("(max-width: 1023px)").matches) return;

      const statements = statementRefs.current.filter(Boolean) as HTMLDivElement[];

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      /* image frame expands from an editorial card to full bleed */
      tl.fromTo(
        stage,
        {
          clipPath: "inset(14% 16% 14% 16% round 2px)",
        },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          duration: 0.42,
          ease: "power1.inOut",
        },
        0
      )
        .fromTo(imgRef.current, { scale: 1.18 }, { scale: 1.0, duration: 0.6, ease: "power1.out" }, 0)
        .to(imgRef.current, { scale: 1.08, duration: 0.4, ease: "power1.in" }, 0.6)
        .to(stage, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.01 }, 0.99);

      /* statements crossfade across the pin */
      statements.forEach((el, i) => {
        const start = 0.08 + i * 0.3;
        const isLast = i === statements.length - 1;
        tl.fromTo(
          el,
          { opacity: 0, y: 46 },
          { opacity: 1, y: 0, duration: 0.09, ease: "power2.out" },
          start
        );
        if (!isLast) {
          tl.to(el, { opacity: 0, y: -36, duration: 0.075, ease: "power2.in" }, start + 0.205);
        }
      });

      /* heading rule grows */
      tl.fromTo("[data-exp-rule]", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power1.inOut" }, 0.12);
    },
    { scope: rootRef }
  );

  return (
    <section ref={rootRef} className="relative bg-ink text-ivory lg:h-[300vh]" aria-label="Our pharmaceutical expertise">
      {/* ------------------------- Desktop: pinned stage ------------------------- */}
      <div className="sticky top-0 hidden h-[100svh] items-center justify-center overflow-hidden lg:flex">
        {/* Full-bleed image stage (revealed via clip) */}
        <div ref={stageRef} className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: "inset(14% 16% 14% 16% round 2px)" }}>
          <div ref={imgRef} className="absolute inset-0 will-change-transform">
            <Image
              src={c.image.src}
              alt={c.image.alt}
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority={false}
            />
          </div>
          <div className="absolute inset-0 bg-ink/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-ink/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />
        </div>

        {/* overlay content */}
        <div className="wrap relative z-10 grid h-full w-full grid-cols-12 items-center">
          <div className="col-span-7">
            <SectionMeta index="02" label={c.metaLabel} />
            <h2 className="d-1 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
              {(c.headline || FALLBACK.headline).map((line, i) => (
                <span key={i} className="block">
                  {line.includes("*") ? (
                    <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">{line.replace(/\*/g, "")}</span>
                  ) : (
                    line
                  )}
                </span>
              ))}
            </h2>

            {/* crossfading statements */}
            <div className="relative mt-12 h-[220px] w-[560px]">
              {disciplines.map((d, i) => (
                <div
                  key={d.index}
                  ref={(el) => {
                    statementRefs.current[i] = el;
                  }}
                  className="absolute inset-0 opacity-0"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="tnum text-[12px] font-bold tracking-label text-teal-bright">{d.index} / 03</span>
                    <span className="h-px w-8 bg-ivory/40" />
                  </div>
                  <h3 className="mt-4 font-display text-[2.3rem] leading-[1.05] tracking-[-0.02em] text-ivory">{d.title}</h3>
                  <p className="mt-4 max-w-[470px] text-[15.5px] leading-relaxed text-ivory/72">{d.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5" />
        </div>

        {/* bottom rail */}
        <div className="wrap absolute inset-x-0 bottom-8 z-10 flex items-center justify-between">
          <span className="eyebrow text-ivory/50">{c.railLabel}</span>
          <div className="flex items-center gap-3">
            <span className="h-px w-[120px] origin-left bg-teal-bright/70" data-exp-rule />
            <span className="tnum text-[11px] font-bold tracking-label text-ivory/60">{c.railRight}</span>
          </div>
        </div>
      </div>

      {/* ------------------------- Mobile: natural stack ------------------------- */}
      <div className="px-5 py-20 lg:hidden">
        <SectionMeta index="02" label={c.metaLabel} />
        <h2 className="d-2 mt-5 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
          {(c.headline || FALLBACK.headline).map((line, i) => (
            <span key={i} className="block">
              {line.includes("*") ? (
                <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">{line.replace(/\*/g, "")}</span>
              ) : (
                line
              )}
            </span>
          ))}
        </h2>

        <div className="relative mt-8 aspect-[4/5] overflow-hidden">
          <Image
            src={c.image.src}
            alt={c.image.alt}
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        </div>

        <div className="mt-10 space-y-9">
          {disciplines.map((d) => (
            <div key={d.index} className="border-l border-ivory/15 pl-5">
              <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">{d.index} / 03</span>
              <h3 className="mt-2 font-display text-[1.7rem] leading-[1.08] text-ivory">{d.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-ivory/70">{d.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
