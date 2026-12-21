"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { pad } from "@/lib/utils";
import type { ProductCategory } from "@/lib/types";

type Bezier = [number, number, number, number];
const EASE_OUT: Bezier = [0.16, 1, 0.3, 1];
const EASE_IN: Bezier = [0.4, 0, 1, 1];

const panel: Variants = {
  hidden: { opacity: 0, y: -14, transition: { duration: 0.3, ease: EASE_OUT } },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_OUT, staggerChildren: 0.045, delayChildren: 0.05 },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.22, ease: EASE_IN } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

export type MegaItem = { heading: string; label: string; href: string; note?: string };

export default function MegaMenu({
  open,
  onClose,
  onNavigate,
  categories,
  mega,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate?: () => void;
  categories: ProductCategory[];
  mega: MegaItem[];
}) {
  const [hovered, setHovered] = useState(0);
  const headings = Array.from(new Set(mega.map((m) => m.heading)));
  const discoverHeading = headings[1] || headings[0] || "Discover";
  const discover = { heading: discoverHeading, items: mega.filter((m) => m.heading === discoverHeading) };
  const active = categories[hovered] ?? categories[0];
  if (!active) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={panel}
          initial="hidden"
          animate="show"
          exit="exit"
          className="absolute inset-x-0 top-full hidden lg:block"
          onMouseLeave={onClose}
        >
          <div className="border-t border-white/[0.07] bg-ink-950/[0.94] backdrop-blur-2xl">
            <div className="wrap grid grid-cols-12 gap-10 pb-12 pt-10">
              {/* Category list */}
              <div className="col-span-7">
                <motion.p variants={item} className="eyebrow mb-6 text-silver">
                  Product Universe — <span className="text-teal-bright">04 categories</span>
                </motion.p>
                <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]" onMouseLeave={() => setHovered(0)}>
                  {categories.map((c, i) => (
                    <motion.li key={c.slug} variants={item}>
                      <Link
                        href={`/products/${c.slug}`}
                        onMouseEnter={() => setHovered(i)}
                        onFocus={() => setHovered(i)}
                        onClick={onNavigate}
                        className="group flex items-baseline gap-5 py-4 transition-colors duration-500"
                      >
                        <span className="tnum w-7 text-[11px] font-bold tracking-label text-silver/70">{c.index}</span>
                        <span className={`font-display text-[clamp(1.55rem,2.3vw,2.15rem)] leading-none tracking-[-0.02em] transition-all duration-500 ease-expo ${hovered === i ? "translate-x-2 text-ivory" : "text-ivory/55"}`}>
                          {c.name}
                        </span>
                        <span className="ml-auto flex items-center gap-3">
                          <span className={`hidden max-w-[240px] truncate text-[12.5px] text-silver transition-all duration-500 xl:block ${hovered === i ? "opacity-100" : "opacity-0 translate-x-2"}`}>
                            {c.tagline}
                          </span>
                          <ArrowUpRight
                            className={`h-[18px] w-[18px] text-teal-bright transition-all duration-500 ease-expo ${hovered === i ? "translate-x-0 translate-y-0 opacity-100" : "-translate-x-1 translate-y-1 opacity-0"}`}
                            strokeWidth={1.75}
                          />
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Preview + discover */}
              <div className="col-span-5 grid grid-cols-5 gap-6">
                <motion.div variants={item} className="col-span-3">
                  <div className="relative aspect-[4/5] overflow-hidden bg-ink-800">
                    {categories.map((c, i) => (
                      <Image
                        key={c.slug}
                        src={c.image}
                        alt=""
                        fill
                        sizes="(min-width:1024px) 28vw, 100vw"
                        className={`object-cover transition-all duration-[900ms] ease-expo ${hovered === i ? "opacity-100 scale-100" : "opacity-0 scale-[1.06]"}`}
                      />
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                      <span className="font-display text-[1.35rem] italic leading-none text-ivory">{active.display}</span>
                      <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">{pad(hovered + 1)} / 04</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={item} className="col-span-2 flex flex-col justify-between">
                  <div>
                    <p className="eyebrow mb-5 text-silver">{discover.heading}</p>
                    <ul className="space-y-4">
                      {discover.items.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            onClick={onNavigate}
                            className="group block text-[14px] font-semibold text-ivory/85 transition-colors hover:text-teal-bright"
                          >
                            <span className="link-line">{l.label}</span>
                            {l.note && <span className="mt-0.5 block text-[12px] font-medium text-silver/80">{l.note}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 border-t border-white/[0.08] pt-5">
                    <p className="text-[12px] leading-relaxed text-silver">
                      Looking for a specific molecule?
                    </p>
                    <Link
                      href="/products"
                      onClick={onNavigate}
                      className="link-line mt-2 text-[13px] font-bold uppercase tracking-label text-teal-bright"
                    >
                      Search the library
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
