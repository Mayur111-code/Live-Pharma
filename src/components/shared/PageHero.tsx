"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { useRef } from "react";

type Crumb = { label: string; href?: string };

export default function PageHero({
  index,
  label,
  title,
  italic,
  lead,
  image,
  imageAlt,
  crumbs,
  tone = "dark",
}: {
  index: string;
  label: string;
  title: string;
  italic?: string;
  lead?: string;
  image?: { src: string; alt: string };
  imageAlt?: string;
  crumbs?: Crumb[];
  tone?: "dark" | "light";
}) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      if (prefersReducedMotion()) {
        gsap.set(root.querySelectorAll("[data-ph]"), { opacity: 1, yPercent: 0, y: 0 });
        return;
      }
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.25 });
        tl.fromTo(root.querySelectorAll("[data-ph-word]"), { yPercent: 115 }, { yPercent: 0, duration: 1.25, stagger: 0.07 }, 0)
          .fromTo(root.querySelectorAll("[data-ph-fade]"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.25)
          .fromTo(root.querySelector("[data-ph-img]"), { clipPath: "inset(0% 0% 100% 0%)", scale: 1.08 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.4, ease: "expo.inOut" }, 0.1);
      }, root);
      return () => ctx.revert();
    },
    { scope: rootRef }
  );

  const dark = tone === "dark";

  return (
    <section ref={rootRef} className={`relative overflow-hidden ${dark ? "bg-ink text-ivory" : "bg-ivory text-ink"}`}>
      {image && (
        <div className="absolute inset-0" aria-hidden="true">
          <div data-ph-img className="absolute inset-0">
            <Image src={image.src} alt="" fill priority sizes="100vw" className="object-cover object-center" />
          </div>
          <div className={`absolute inset-0 ${dark ? "bg-ink/78" : "bg-ivory/86"}`} />
          <div className={`absolute inset-0 ${dark ? "bg-gradient-to-t from-ink via-ink/55 to-ink/60" : "bg-gradient-to-t from-ivory via-ivory/50 to-ivory/70"}`} />
        </div>
      )}

      <div className="wrap relative flex min-h-[68svh] flex-col justify-end pb-16 pt-[calc(var(--header-h)+72px)] lg:min-h-[74svh] lg:pb-20">
        {/* crumbs */}
        <nav aria-label="Breadcrumb" data-ph-fade className="mb-10 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-label opacity-0" style={{ color: dark ? "#9BA7B0" : "#6E7C87" }}>
          <Link href="/" className="transition-colors hover:text-teal-bright">Home</Link>
          {crumbs?.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <ChevronRight className="h-3 w-3 opacity-60" strokeWidth={2} />
              {c.href ? (
                <Link href={c.href} className="transition-colors hover:text-teal-bright">{c.label}</Link>
              ) : (
                <span className={dark ? "text-ivory/85" : "text-ink/80"}>{c.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div data-ph-fade className={`flex items-center gap-4 opacity-0`}>
          <span className={`tnum text-[11px] font-bold tracking-label ${dark ? "text-teal-bright" : "text-teal-deep"}`}>{index}</span>
          <span className={`h-px w-10 ${dark ? "bg-ivory/30" : "bg-ink/25"}`} />
          <span className={`eyebrow ${dark ? "text-ivory/70" : "text-ink/70"}`}>{label}</span>
        </div>

        <h1 className="d-1 mt-5 max-w-[1200px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
          <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
            <span data-ph-word className="inline-block">{title}</span>
          </span>
          {italic && (
            <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <span data-ph-word className="font-display inline-block !font-normal normal-case italic tracking-[-0.02em]" style={{ color: dark ? "#2CC9BE" : "#0A6E6C" }}>
                {italic}
              </span>
            </span>
          )}
        </h1>

        {lead && (
          <p data-ph-fade className={`lead mt-7 max-w-[560px] opacity-0 ${dark ? "text-ivory/70" : "text-ink/70"}`}>
            {lead}
          </p>
        )}
      </div>
    </section>
  );
}
