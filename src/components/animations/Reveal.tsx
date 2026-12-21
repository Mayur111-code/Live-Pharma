"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  y?: number;
  x?: number;
  delay?: number;
  duration?: number;
  start?: string;
  /** If set, animates from this opacity */
  fromOpacity?: number;
  /** Split children into staggered items using [data-stagger-item] */
  childSelector?: string;
  stagger?: number;
};

/**
 * Generic scroll-triggered reveal built on GSAP ScrollTrigger.
 * Kept deliberately restrained: translate + opacity only.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
  y = 44,
  x = 0,
  delay = 0,
  duration = 1.1,
  start = "top 85%",
  fromOpacity = 0,
  childSelector,
  stagger = 0.08,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const targets: HTMLElement[] = childSelector
      ? Array.from(el.querySelectorAll<HTMLElement>(childSelector))
      : [el];

    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0, x: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(targets, { opacity: fromOpacity, y, x, willChange: "transform, opacity" });
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        x: 0,
        duration,
        delay,
        ease: "expo.out",
        stagger: childSelector ? stagger : 0,
        clearProps: "willChange",
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [y, x, delay, duration, start, fromOpacity, childSelector, stagger]);

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}

/** Numbered mask reveal for lines of text — clips from below */
export function LineMask({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("block overflow-hidden pb-[0.14em] -mb-[0.14em]", className)}>{children}</span>;
}
