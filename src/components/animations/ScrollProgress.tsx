"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** Hairline scroll progress indicator pinned to the top edge. */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const ctx = gsap.context(() => {
      gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
      const onScroll = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        gsap.set(bar, { scaleX: p });
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-[85] h-[2px] pointer-events-none" aria-hidden="true">
      <div ref={barRef} className="h-full w-full bg-teal-bright will-change-transform" />
    </div>
  );
}
