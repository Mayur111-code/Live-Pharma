"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { isIntroDone, markIntroDone } from "@/lib/intro";
import { LogoMark } from "@/components/shared/Logo";

type Phase = "init" | "run" | "done";

/**
 * First-visit curtain. Short by design (≈1.6s), then it lifts to reveal the hero.
 * Skipped entirely for reduced-motion users and on client-side revisits.
 * Phase-based so refs are guaranteed to exist before GSAP touches them.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("init");
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  /* Decide whether to run (before first paint) */
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("lp-intro-seen");

    if (reduce || seen || isIntroDone()) {
      markIntroDone();
      setPhase("done");
      return;
    }

    sessionStorage.setItem("lp-intro-seen", "1");
    document.documentElement.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("lp:scroll-lock", { detail: { locked: true } }));
    setPhase("run");
  }, []);

  /* Animate once the curtain is in the DOM */
  useLayoutEffect(() => {
    if (phase !== "run") return;
    const root = rootRef.current;
    const counter = counterRef.current;
    const line = lineRef.current;
    if (!root || !counter || !line) return;

    const release = () => {
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new CustomEvent("lp:scroll-lock", { detail: { locked: false } }));
      window.scrollTo(0, 0);
    };

    const ctx = gsap.context(() => {
      const progress = { v: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          release();
          setPhase("done");
          markIntroDone();
        },
      });

      tl.fromTo("[data-pre-mark]", { opacity: 0, y: 18, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 0.05)
        .fromTo("[data-pre-word] span", { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.055 }, 0.15)
        .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.15, ease: "power2.inOut" }, 0.1)
        .to(
          progress,
          {
            v: 100,
            duration: 1.15,
            ease: "power2.inOut",
            onUpdate: () => {
              counter.textContent = String(Math.round(progress.v)).padStart(3, "0");
            },
          },
          0.1
        )
        .to("[data-pre-content]", { y: -34, opacity: 0, duration: 0.5, ease: "power2.in" }, "+=0.1")
        .to(root, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, "<0.12");
    }, root);

    return () => {
      ctx.revert();
      release();
    };
  }, [phase]);

  if (phase !== "run") return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink-950 text-ivory"
      aria-hidden="true"
    >
      <div data-pre-content className="flex flex-col items-center">
        <div data-pre-mark className="mb-6 text-ivory">
          <LogoMark className="h-[30px]" />
        </div>
        <div data-pre-word className="flex gap-[0.3em] overflow-hidden font-sans text-[13px] font-extrabold uppercase leading-none tracking-[0.34em]">
          {"LIVE PHARMA".split("").map((ch, i) => (
            <span key={i} className="inline-block">
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-[clamp(20px,4.4vw,76px)] pb-8">
        <div className="mb-4 flex items-end justify-between text-[11px] font-semibold uppercase tracking-label text-silver">
          <span>Pharmaceutical connections</span>
          <span className="tnum text-ivory">
            <span ref={counterRef}>000</span>
          </span>
        </div>
        <div className="h-px w-full overflow-hidden bg-white/10">
          <span ref={lineRef} className="block h-full w-full origin-left bg-teal-bright" />
        </div>
      </div>
    </div>
  );
}
