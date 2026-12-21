"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { ProductCategory } from "@/lib/types";
import { onIntroDone } from "@/lib/intro";
import { cn } from "@/lib/utils";

const CYCLE_MS = 6200;

export type HeroContent = {
  eyebrow: string;
  topRightLine1: string;
  topRightLine2: string;
  verticalLabel: string;
  sealText: string;
  headline: { text: string; italic?: boolean }[];
  description: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
};

export default function Hero({ content, categories }: { content: HeroContent; categories: ProductCategory[] }) {
  const heroSlides = categories.map((c) => ({
    slug: c.slug,
    index: c.index,
    code: c.display,
    display: c.display,
    tagline: c.tagline,
    image: c.image,
    alt: c.imageAlt,
  }));
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cyclingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ------------------------------------------------------------ */
  /*  Slide transition                                               */
  /* ------------------------------------------------------------ */
  const goTo = useCallback((next: number, immediate = false) => {
    const prev = activeRef.current;
    if (next === prev) return;
    const incoming = slideRefs.current[next];
    const outgoing = slideRefs.current[prev];
    if (!incoming || !outgoing) return;

    activeRef.current = next;
    setActive(next);

    if (prefersReducedMotion() || immediate) {
      gsap.set(incoming, { clipPath: "inset(0% 0% 0% 0%)", zIndex: 2 });
      gsap.set(outgoing, { zIndex: 1 });
      return;
    }

    gsap.killTweensOf([incoming, outgoing, captionRefs.current[next], captionRefs.current[prev]]);
    gsap.set(incoming, { zIndex: 2, clipPath: "inset(0% 0% 100% 0%)" });
    gsap.fromTo(
      incoming.querySelector("[data-frame]"),
      { scale: 1.14 },
      { scale: 1, duration: 2.2, ease: "power3.out" }
    );
    gsap.to(incoming, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.2,
      ease: "power4.inOut",
      onComplete: () => {
        gsap.set(outgoing, { zIndex: 0 });
      },
    });

    const inCap = captionRefs.current[next];
    const outCap = captionRefs.current[prev];
    if (inCap) gsap.fromTo(inCap, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, delay: 0.55, ease: "expo.out" });
    if (outCap) gsap.to(outCap, { y: -16, opacity: 0, duration: 0.4, ease: "power2.in" });
  }, []);

  /* autoplay */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    timerRef.current = setInterval(() => {
      if (document.hidden || cycledByUser.current) return;
      goTo((activeRef.current + 1) % heroSlides.length);
    }, CYCLE_MS);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [goTo]);

  const cycledByUser = useRef(false);
  const onTab = (i: number) => {
    cycledByUser.current = true;
    goTo(i);
    // resume autoplay after a pause
    setTimeout(() => {
      cycledByUser.current = false;
    }, 14000);
  };

  /* ------------------------------------------------------------ */
  /*  Entrance + scroll parallax                                     */
  /* ------------------------------------------------------------ */
  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const reduce = prefersReducedMotion();

      const intro = () => {
        if (reduce) {
          gsap.set(root.querySelectorAll("[data-hero-reveal]"), { opacity: 1, y: 0 });
          gsap.set(root.querySelectorAll("[data-hero-word]"), { yPercent: 0 });
          gsap.set(root.querySelectorAll("[data-slide]"), { clipPath: "inset(0% 0% 0% 0%)", zIndex: 0 });
          return;
        }

        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        const first = slideRefs.current[activeRef.current];

        tl.set(root.querySelectorAll("[data-slide]"), { clipPath: "inset(0% 0% 100% 0%)" })
          .set(first, { zIndex: 2 })
          .set(root.querySelector("[data-hero-stage]"), { scale: 1.06, transformOrigin: "70% 40%" })
          .set(root.querySelectorAll("[data-hero-word]"), { yPercent: 118, willChange: "transform" })
          .set(root.querySelectorAll("[data-hero-fade]"), { opacity: 0, y: 26 })

          /* image reveal */
          .to(first, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0.05)
          .to(root.querySelector("[data-hero-stage]"), { scale: 1, duration: 2.6, ease: "expo.out" }, 0.05)

          /* headline */
          .to(
            root.querySelectorAll("[data-hero-word]"),
            { yPercent: 0, duration: 1.35, stagger: Math.min(0.06, 0.42 / 5) },
            0.34
          )
          .to(root.querySelectorAll("[data-hero-fade]"), { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 0.72)
          .to(root.querySelectorAll("[data-hero-fade-right]"), { opacity: 1, duration: 1.2, stagger: 0.08 }, 0.9)
          .fromTo(
            root.querySelector("[data-hero-badge]"),
            { opacity: 0, scale: 0.7, rotate: -40 },
            { opacity: 1, scale: 1, rotate: 0, duration: 1.4 },
            1.0
          )
          .fromTo(root.querySelector("[data-scroll-line]"), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "power3.inOut" }, 1.05)
          .set(root.querySelectorAll("[data-hero-word]"), { clearProps: "willChange" });
      };

      let started = false;
      const unsub = onIntroDone(() => {
        if (started) return;
        started = true;
        intro();
      });

      /* Scroll parallax — restrained */
      if (!reduce) {
        gsap.to(root.querySelector("[data-hero-stage]"), {
          yPercent: 9,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(root.querySelector("[data-hero-content]"), {
          yPercent: -7,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
        ScrollTrigger.refresh();
      }

      return () => unsub();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-ivory"
      aria-label="LIVE PHARMA — Advancing Pharmaceutical Connections"
    >
      {/* ----------------------------- image stage ----------------------------- */}
      <div className="absolute inset-0 lg:left-auto lg:w-[64%]" data-hero-stage>
        <div className="relative h-full w-full overflow-hidden">
          {heroSlides.map((s, i) => (
            <div
              key={s.slug}
              data-slide
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="absolute inset-0 will-change-[clip-path]"
              style={{ clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", zIndex: i === 0 ? 2 : 0 }}
              aria-hidden={active !== i}
            >
              <div data-frame className="absolute inset-0">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 64vw, 100vw"
                  className="object-cover object-center"
                />
              </div>
              {/* tone + legibility overlays */}
              <div className="absolute inset-0 bg-ink/45 lg:bg-ink/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent lg:from-ink lg:via-ink/30 lg:to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-ink via-ink/60 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-ink/90 to-transparent lg:from-ink/70" />
              {/* teal wash for brand cohesion */}
              <div className="absolute inset-0 bg-teal-ink/15" />
            </div>
          ))}
        </div>
      </div>

      {/* ----------------------------- floating editorial labels ----------------------------- */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block" aria-hidden="true">
        {/* vertical caption */}
        <div
          data-hero-fade-right
          className="absolute right-[26px] top-1/2 flex -translate-y-1/2 flex-col items-center gap-4 opacity-0"
        >
          <span className="vertical-rl text-[10.5px] font-bold uppercase tracking-[0.42em] text-ivory/60">
            {content?.verticalLabel || "Verified pharmaceutical connections"}
          </span>
          <span className="h-16 w-px bg-ivory/25" />
        </div>

        {/* rotating seal */}
        <div
          data-hero-badge
          className="absolute bottom-[27%] right-[5.5%] opacity-0 xl:right-[6%]"
        >
          <div className="relative grid h-[138px] w-[138px] place-items-center xl:h-[158px] xl:w-[158px]">
            <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full">
              <defs>
                <path id="hero-seal-path" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
              </defs>
              <text className="fill-ivory/80" style={{ fontSize: "6.9px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" }}>
                <textPath href="#hero-seal-path" startOffset="0%">
                  {content?.sealText || "LIVE PHARMA · ADVANCING CONNECTIONS ·"}
                </textPath>
              </text>
            </svg>
            <span className="grid h-[52px] w-[52px] place-items-center rounded-full border border-ivory/25 bg-ink/40 backdrop-blur-sm xl:h-[60px] xl:w-[60px]">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-teal-bright">
                <path d="M12 3v18M12 21c0-4.2 2.4-7.2 6.5-7.8V3.6C14.6 4.2 12 7.6 12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 21c0-4.2-2.4-7.2-6.5-7.8V3.6C9.4 4.2 12 7.6 12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* ----------------------------- content ----------------------------- */}
      <div className="wrap relative z-10 flex min-h-[100svh] flex-1 flex-col pb-6 pt-[calc(var(--header-h)+18px)] lg:pb-8">
        {/* top row */}
        <div className="flex items-start justify-between">
          <p data-hero-fade className="eyebrow flex items-center gap-3 text-ivory/75 opacity-0">
            <span className="relative flex h-2 w-2">
              <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-teal-bright" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-bright/80" />
            </span>
            {content?.eyebrow || "Live Pharma — Pharmaceutical Trading & Distribution"}
          </p>
          <p data-hero-fade className="tnum hidden text-right text-[11px] font-bold uppercase tracking-label text-ivory/50 opacity-0 lg:block">
            {content?.topRightLine1 || "Enquiries welcome"}
            <br />
            <span className="text-teal-bright">{content?.topRightLine2 || "India · Global"}</span>
          </p>
        </div>

        {/* main block */}
        <div data-hero-content className="mt-auto max-w-[1200px]">
          <h1 className="d-hero font-sans font-extrabold uppercase text-ivory" style={{ letterSpacing: "-0.04em" }}>
            {(content?.headline ?? [
              { text: "Advancing", italic: false },
              { text: "Pharmaceutical", italic: true },
              { text: "Connections.", italic: false },
            ]).map((line, i) => (
              <span
                key={line.text + i}
                className={cn("block overflow-hidden", line.italic ? "pb-[0.08em] -mb-[0.08em]" : "pb-[0.06em] -mb-[0.06em]")}
              >
                <span
                  data-hero-word
                  className={cn(
                    "inline-block",
                    line.italic && "font-display !font-normal italic tracking-[-0.02em] text-teal-bright"
                  )}
                  style={line.italic ? { fontSize: "1.04em" } : undefined}
                >
                  {line.text}
                </span>
              </span>
            ))}
          </h1>

          <div className="mt-7 flex flex-col gap-7 lg:mt-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
            <p data-hero-fade className="lead max-w-[430px] text-ivory/72 opacity-0">
              {content?.description ||
                "A verified trading partner for APIs, intermediates, excipients and finished formulations — linking qualified sources with the teams that make medicines."}
            </p>

            <div data-hero-fade className="flex flex-wrap items-center gap-3.5 opacity-0">
              <Link href={content?.ctaPrimary?.href || "/products"} className="btn btn-primary">
                <span className="btn-label">{content?.ctaPrimary?.label || "Explore the Universe"}</span>
                <span className="btn-label-ghost" aria-hidden="true">{content?.ctaPrimary?.label || "Explore the Universe"}</span>
                <span className="btn-arrow">
                  <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                  <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                </span>
              </Link>
              <Link href={content?.ctaSecondary?.href || "/request-a-quote"} className="btn btn-ghost !text-ivory">
                <span className="btn-label">{content?.ctaSecondary?.label || "Request a Quote"}</span>
                <span className="btn-label-ghost" aria-hidden="true">{content?.ctaSecondary?.label || "Request a Quote"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* active slide caption — in flow on mobile so it never collides with the CTAs */}
        <div className="relative mt-8 h-[46px] md:hidden" aria-hidden="true">
          {heroSlides.map((s, i) => (
            <div
              key={`cap-${s.slug}`}
              ref={(el) => {
                captionRefs.current[i] = el;
              }}
              className="pointer-events-none absolute bottom-0 left-0"
              style={{ opacity: active === i ? 1 : 0 }}
            >
              <p className="font-display text-[1.35rem] italic leading-none text-ivory">{s.code}</p>
              <p className="mt-1.5 text-[11px] text-ivory/55">{s.tagline}</p>
            </div>
          ))}
        </div>

        {/* bottom bar */}
        <div className="mt-5 flex items-end justify-between gap-6 border-t border-white/[0.12] pt-5 md:mt-10 lg:mt-12">
          {/* scroll cue */}
          <a
            href="#introduction"
            data-hero-fade
            className="group flex items-center gap-4 opacity-0"
            aria-label="Scroll to introduction"
          >
            <span className="relative block h-11 w-px overflow-hidden bg-white/15">
              <span data-scroll-line className="absolute inset-0 block origin-top bg-teal-bright" />
            </span>
            <span className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-label text-ivory/60 transition-colors group-hover:text-teal-bright">Scroll</span>
              <span className="mt-0.5 hidden text-[11px] text-ivory/40 sm:block">to begin the story</span>
            </span>
            <ArrowDown className="h-4 w-4 -translate-y-0.5 text-teal-bright transition-transform duration-500 group-hover:translate-y-0.5" strokeWidth={1.75} />
          </a>

          {/* category tabs */}
          <div data-hero-fade className="hidden opacity-0 md:block">
            <div className="flex items-end gap-6 lg:gap-8" role="tablist" aria-label="Product categories featured in hero">
              {heroSlides.map((s, i) => (
                <button
                  key={s.slug}
                  role="tab"
                  aria-selected={active === i}
                  onClick={() => onTab(i)}
                  className="group relative block pb-3 text-left"
                >
                  <span className={cn(
                    "tnum block text-[10px] font-bold tracking-label transition-colors duration-300",
                    active === i ? "text-teal-bright" : "text-ivory/40 group-hover:text-ivory/70"
                  )}>
                    {s.index}
                  </span>
                  <span className={cn(
                    "mt-1 block text-[12px] font-semibold tracking-wide transition-all duration-500 ease-expo",
                    active === i ? "text-ivory" : "text-ivory/45 group-hover:text-ivory/80"
                  )}>
                    {s.display}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 h-px overflow-hidden bg-white/10">
                    <span
                      className={cn(
                        "absolute inset-0 origin-left bg-teal-bright transition-transform duration-700 ease-expo",
                        active === i ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </span>
                  {active === i && !prefersReducedMotion() && (
                    <span key={`p-${active}`} className="progress-sweep absolute bottom-0 left-0 h-px bg-teal-bright/60" style={{ animation: `sweep ${CYCLE_MS}ms linear` }} />
                  )}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      <style jsx>{`
        @keyframes sweep {
          from { width: 0%; }
          to { width: 100%; }
        }
        .progress-sweep { width: 0%; }
      `}</style>
    </section>
  );
}
