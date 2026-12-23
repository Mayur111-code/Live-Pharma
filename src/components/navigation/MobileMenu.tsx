"use client";

import Link from "next/link";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import type { ProductCategory } from "@/lib/types";
import { lockScroll } from "@/components/providers/SmoothScroll";
import Image from "next/image";

const ease = [0.16, 1, 0.3, 1] as const;

export default function MobileMenu({
  open,
  onClose,
  nav,
  categories,
  cta,
}: {
  open: boolean;
  onClose: () => void;
  nav: { label: string; href: string }[];
  categories: ProductCategory[];
  cta: { ctaLabel: string; ctaHref: string; ctaVisible: boolean };
}) {
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex flex-col bg-ink-950 text-ivory lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)", transition: { duration: 0.75, ease } }}
          exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1] } }}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div className="flex h-[var(--header-h)] items-center justify-between px-5">
            <Link href="/" onClick={onClose} aria-label="LIVE PHARMA — home" className="inline-flex items-center">
              <Image
                src="/images/live-pharma-official.png"
                alt="LIVE PHARMA — Quality. Reliability. Innovation. Delivered Worldwide."
                width={900}
                height={381}
                className="h-auto max-h-[54px] w-[132px] object-contain"
              />
            </Link>
            <button
              onClick={onClose}
              aria-label="Close menu"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-ivory transition-colors hover:border-teal-bright hover:text-teal-bright"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-10 pt-4">
            <motion.nav
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.055, delayChildren: 0.22 } } }}
              aria-label="Primary"
            >
              {nav.map((item, i) => (
                <motion.div
                  key={item.href}
                  variants={{
                    hidden: { opacity: 0, y: 34 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
                  }}
                  className="border-b border-white/[0.08]"
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="group flex items-baseline justify-between py-4"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-[2rem] leading-none tracking-[-0.02em] text-ivory">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-silver transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-teal-bright" strokeWidth={1.5} />
                  </Link>
                </motion.div>
              ))}
            </motion.nav>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.62, duration: 0.7, ease } }}
              className="mt-8"
            >
              <p className="eyebrow mb-4 text-silver">Product Universe</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/products/${c.slug}`}
                    onClick={onClose}
                    className="text-[14px] font-semibold text-ivory/80 transition-colors hover:text-teal-bright"
                  >
                    {c.display}
                  </Link>
                ))}
              </div>

              <div className="mt-9 flex flex-col gap-4">
                {cta.ctaVisible !== false && (
                  <Link
                    href={cta.ctaHref || "/request-a-quote"}
                    onClick={onClose}
                    className="inline-flex h-[54px] items-center justify-center rounded-full bg-teal-bright px-7 text-[12.5px] font-bold uppercase tracking-[0.14em] text-ink"
                  >
                    {cta.ctaLabel || "Request a Quote"}
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
