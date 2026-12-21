"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

/**
 * Lenis + GSAP ScrollTrigger integration.
 * - Single RAF loop driven by gsap.ticker
 * - ScrollTrigger.scrollerProxy not needed: Lenis animates native scroll
 * - Disabled entirely for reduced-motion users
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      anchors: false,
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Locks used by mobile menu / intro
    const onLock = (e: Event) => {
      const detail = (e as CustomEvent<{ locked: boolean }>).detail;
      if (detail?.locked) lenis.stop();
      else lenis.start();
    };
    window.addEventListener("lp:scroll-lock", onLock);

    return () => {
      window.removeEventListener("lp:scroll-lock", onLock);
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, []);

  // Scroll to top on route change (native scroll is authoritative)
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return <>{children}</>;
}

export function lockScroll(locked: boolean) {
  window.dispatchEvent(new CustomEvent("lp:scroll-lock", { detail: { locked } }));
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

export function scrollToId(id: string, offset = -90) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset, duration: 1.4 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}
