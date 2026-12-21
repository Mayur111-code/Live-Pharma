"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  text: string;
  className?: string;
  /** Words (italic serif) wrapped in asterisks in the source text, e.g. "Advancing *Pharmaceutical* Connections." */
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  /** Delay before the animation begins (seconds) */
  delay?: number;
  /** Stagger between word groups */
  stagger?: number;
  /** Duration for each word's rise */
  duration?: number;
  /** Play when scrolled into view instead of on mount */
  onScroll?: boolean;
  /** Initial state: y offset in % */
  y?: number;
  /** Optional: split words by line groups instead of word-by-word */
  once?: boolean;
  immediate?: boolean;
  id?: string;
};

type Chunk = { word: string; italic: boolean };

/** Walks the string, toggling italics on every `*` so *multi word spans* work. */
function parse(text: string): Chunk[] {
  const out: Chunk[] = [];
  let italic = false;
  let cur = "";
  const flush = () => {
    if (cur) {
      out.push({ word: cur, italic });
      cur = "";
    }
  };
  for (const ch of text) {
    if (ch === "*") {
      flush();
      italic = !italic;
    } else if (/\s/.test(ch)) {
      flush();
    } else {
      cur += ch;
    }
  }
  flush();
  return out;
}

/**
 * Word-by-word masked rise reveal. Words are chunked into visual lines using
 * Range rects *after layout*, so line breaks never cut through the animation.
 */
export default function SplitText({ text, className, as: Tag = "span", delay = 0, stagger = 0.035, duration = 1.05, onScroll = false, y = 112, once = true, id }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const chunks = parse(text);
  const safeStagger = Math.min(stagger, 0.5 / Math.max(chunks.length, 1));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    if (!words.length) return;

    if (prefersReducedMotion()) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(words, { yPercent: y, willChange: "transform" });

      const tween = gsap.to(words, {
        yPercent: 0,
        duration,
        ease: "expo.out",
        stagger: safeStagger,
        delay,
        clearProps: "willChange",
        paused: onScroll,
        scrollTrigger: onScroll
          ? {
              trigger: el,
              start: "top 82%",
              once,
              toggleActions: "play none none none",
            }
          : undefined,
      });

      return () => {
        tween.kill();
      };
    }, el);

    return () => ctx.revert();
  }, [text, delay, safeStagger, duration, onScroll, y, once]);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={cn("block", className)}
      id={id}
      aria-label={text.replace(/\*/g, "")}
    >
      {chunks.map((c, i) => (
        <span
          key={`${c.word}-${i}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom"
          style={{ paddingBottom: "0.12em", marginBottom: "-0.12em" }}
        >
          <span
            data-word
            className={cn("inline-block will-change-transform", c.italic && "font-display italic")}
            style={{ paddingRight: "0.24em" }}
          >
            {c.word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
