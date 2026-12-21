"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import Logo from "@/components/shared/Logo";
import MegaMenu from "@/components/navigation/MegaMenu";
import MobileMenu from "@/components/navigation/MobileMenu";
import type { ProductCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { onIntroDone } from "@/lib/intro";

export type HeaderNavItem = { label: string; href: string; mega?: string };
export type HeaderMegaItem = { heading: string; label: string; href: string; note?: string };
export type HeaderSettings = { ctaLabel: string; ctaHref: string; ctaVisible: boolean };

export default function Header({
  nav,
  categories,
  header,
  mega,
}: {
  nav: HeaderNavItem[];
  categories: ProductCategory[];
  header: HeaderSettings;
  mega: HeaderMegaItem[];
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const lastY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* entrance after preloader */
  useEffect(() => onIntroDone(() => setReady(true)), []);

  /* scroll state */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const goingDown = y > lastY.current && y > 420;
      setHidden(goingDown && !menuOpen);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  /* close overlays on route change */
  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  /* Esc closes menus */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenuOpen(true);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenuOpen(false), 140);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <motion.header
        initial={{ y: -84, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -84, opacity: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        className={cn(
          "fixed inset-x-0 top-0 z-nav transition-[transform,background-color,border-color,backdrop-filter] duration-500 ease-expo",
          scrolled
            ? "border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
          hidden ? "-translate-y-full" : "translate-y-0"
        )}
        onMouseLeave={scheduleClose}
      >
        <div
          className={cn(
            "wrap flex items-center justify-between transition-[height] duration-500 ease-expo",
            scrolled ? "h-[68px]" : "h-[var(--header-h)]"
          )}
        >
          <Logo onClick={() => setMenuOpen(false)} />

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex xl:gap-9">
            {nav.map((item) => {
              const active = isActive(item.href);
              if (item.mega === "products") {
                return (
                  <button
                    key={item.href}
                    type="button"
                    onMouseEnter={openMenu}
                    onFocus={openMenu}
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-expanded={menuOpen}
                    aria-haspopup="true"
                    className={cn(
                      "nav-link flex items-center gap-1.5 text-[13.5px] font-semibold tracking-[0.01em] transition-colors duration-300",
                      active || menuOpen ? "text-ivory" : "text-ivory/70 hover:text-ivory"
                    )}
                    data-active={active || menuOpen}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-500 ease-expo", menuOpen && "rotate-180 text-teal-bright")}
                      strokeWidth={2}
                    />
                  </button>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "nav-link text-[13.5px] font-semibold tracking-[0.01em] transition-colors duration-300",
                    active ? "text-ivory" : "text-ivory/70 hover:text-ivory"
                  )}
                  data-active={active}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={header.ctaHref || "/request-a-quote"}
              className={cn("btn btn-teal hidden !h-[46px] !px-6 !text-[11.5px]", header.ctaVisible !== false && "lg:inline-flex")}
            >
              <span className="btn-label">{header.ctaLabel || "Request a Quote"}</span>
              <span className="btn-arrow">
                <ArrowUpRight className="h-[16px] w-[16px]" strokeWidth={2} />
                <ArrowUpRight className="h-[16px] w-[16px]" strokeWidth={2} />
              </span>
            </Link>
            <Link
              href="/products"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-ivory/80 transition-colors hover:border-teal-bright hover:text-teal-bright sm:grid lg:hidden"
              aria-label="Search products"
            >
              <svg viewBox="0 0 20 20" fill="none" className="h-[17px] w-[17px]">
                <circle cx="9" cy="9" r="6.25" stroke="currentColor" strokeWidth="1.6" />
                <path d="m13.6 13.6 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-ivory transition-colors hover:border-teal-bright hover:text-teal-bright lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Mega menu panel */}
        <div onMouseEnter={openMenu}>
          <MegaMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={() => setMenuOpen(false)} categories={categories} mega={mega} />
        </div>
      </motion.header>

      {/* Dim layer under mega menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="dim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 hidden bg-ink-950/60 lg:block"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} nav={nav} categories={categories} cta={header} />
    </>
  );
}
