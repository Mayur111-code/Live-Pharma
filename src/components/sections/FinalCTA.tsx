"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";

export type FinalCtaContent = {
  eyebrow: string;
  headline: string[];
  body: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
  strip: string[];
  imageBg: { src: string; alt: string };
};

const FALLBACK: FinalCtaContent = {
  eyebrow: "Start a conversation",
  headline: ["Let's Create Stronger", "*Pharmaceutical* Connections."],
  body: "Send the specification, the quantity and the destination. We will take it from there with a considered response — and the documentation to back it.",
  ctaPrimary: { label: "Request a Quote", href: "/request-a-quote" },
  ctaSecondary: { label: "Write to the desk", href: "mailto:sales@livepharma.in" },
  strip: ["Specifications reviewed", "Sources verified", "Documents in order"],
  imageBg: { src: "/images/port-dusk.jpg", alt: "Container terminal at dusk with gantry cranes and a laden ship" },
};

export default function FinalCTA({ content }: { content?: FinalCtaContent }) {
  const c = { ...FALLBACK, ...(content || {}) } as FinalCtaContent;
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion()) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-cta-bg]",
          { yPercent: -8, scale: 1.08 },
          {
            yPercent: 8,
            scale: 1.08,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
        gsap.fromTo(
          "[data-cta-orb]",
          { rotate: 0 },
          { rotate: 40, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } }
        );
      }, root);

      return () => ctx.revert();
    },
    { scope: rootRef }
  );

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-ink-950 text-ivory">
      {/* cinematic backdrop */}
      <div className="absolute inset-0" aria-hidden="true">
        <div data-cta-bg className="absolute inset-[-8%]">
          <Image src={c.imageBg.src} alt="" fill sizes="100vw" className="object-cover object-center" />
        </div>
        <div className="absolute inset-0 bg-ink-950/72" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,13,20,0.78)_0%,rgba(4,13,20,0.45)_55%,rgba(4,13,20,0.2)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-transparent to-ink-950" />
        <div className="absolute inset-0 bg-teal-ink/25" />
      </div>

      {/* giant concentric rings */}
      <div aria-hidden="true" data-cta-orb className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {[420, 640, 880, 1140].map((s) => (
          <div
            key={s}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ivory/[0.07]"
            style={{ width: s, height: s }}
          />
        ))}
        <div className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-bright shadow-[0_0_60px_30px_rgba(44,201,190,0.35)]" />
      </div>

      <div className="wrap relative flex min-h-[92svh] flex-col items-center justify-center py-28 text-center lg:py-36">
        <Reveal y={26}>
          <p className="eyebrow inline-flex items-center gap-3 text-teal-bright">
            <span className="h-px w-10 bg-teal-bright/70" />
            {c.eyebrow}
            <span className="h-px w-10 bg-teal-bright/70" />
          </p>
        </Reveal>

        <h2 className="d-1 mt-8 max-w-[1150px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
          {(c.headline || FALLBACK.headline).map((line, i) => (
            <SplitText key={i} as="span" text={line} onScroll delay={i * 0.1} className="block" />
          ))}
        </h2>

        <Reveal className="mt-9 max-w-[560px]" delay={0.15}>
          <p className="lead text-ivory/68">{c.body}</p>
        </Reveal>

        <Reveal className="mt-11 flex flex-col items-center gap-4 sm:flex-row" delay={0.22}>
          <Link href={c.ctaPrimary.href || "/request-a-quote"} className="btn btn-teal !h-[62px] !px-9">
            <span className="btn-label">{c.ctaPrimary.label || "Request a Quote"}</span>
            <span className="btn-label-ghost" aria-hidden="true">{c.ctaPrimary.label || "Request a Quote"}</span>
            <span className="btn-arrow">
              <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
              <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
            </span>
          </Link>
          <a href={c.ctaSecondary.href || "mailto:sales@livepharma.in"} className="btn btn-ghost !h-[62px] !px-9 !text-ivory">
            <span className="btn-label">{c.ctaSecondary.label || "Write to the desk"}</span>
            <span className="btn-label-ghost" aria-hidden="true">{c.ctaSecondary.label || "Write to the desk"}</span>
          </a>
        </Reveal>

        <Reveal className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[12px] font-bold uppercase tracking-label text-ivory/45" delay={0.3} y={20}>
          {(c.strip || FALLBACK.strip).map((line, i) => (
            <span key={line + i} className="contents">
              {i > 0 && <span className="hidden h-1 w-1 rounded-full bg-ivory/30 sm:block" />}
              <span>{line}</span>
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
