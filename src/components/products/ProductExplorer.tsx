"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { CategorySlug, Product, ProductCategory } from "@/lib/types";
import { slugify } from "@/lib/utils";

const shortLabel = (display: string) => (display === "Finished Formulations" ? "Finished" : display);

export default function ProductExplorer({
  initialCategory = "all",
  compact = false,
  showHeroCounts = true,
  categories,
  products,
}: {
  initialCategory?: CategorySlug | "all";
  compact?: boolean;
  showHeroCounts?: boolean;
  categories: ProductCategory[];
  products: Product[];
}) {
  const categoryTabs: { slug: CategorySlug | "all"; label: string }[] = [
    { slug: "all", label: "All" },
    ...categories.map((c) => ({ slug: c.slug as CategorySlug | "all", label: shortLabel(c.display) })),
  ];
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategorySlug | "all">(initialCategory);
  const [family, setFamily] = useState<string>("all");
  const [limit, setLimit] = useState(compact ? 12 : 24);
  const deferredQuery = useDeferredValue(query);

  const base = useMemo(() => (cat === "all" ? products : products.filter((p) => p.category === cat)), [cat]);

  const families = useMemo(() => {
    const set = new Map<string, number>();
    base.forEach((p) => set.set(p.family, (set.get(p.family) ?? 0) + 1));
    return Array.from(set.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [base]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return base.filter((p) => {
      if (family !== "all" && p.family !== family) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.family} ${p.meta ?? ""} ${(p.descriptors ?? []).join(" ")} ${p.category}`.toLowerCase();
      return q.split(/\s+/).every((term) => hay.includes(term));
    });
  }, [base, family, deferredQuery]);

  const visible = filtered.slice(0, limit);
  const activeLabel = categories.find((c) => c.slug === cat)?.display;

  const selectCat = (next: CategorySlug | "all") => {
    setCat(next);
    setFamily("all");
    setLimit(compact ? 12 : 24);
  };

  return (
    <div>
      {/* controls */}
      <div className="flex flex-col gap-6 border-b border-ivory/[0.1] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-silver">Browse by category</p>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Product category">
            {categoryTabs.map((t) => {
              const active = cat === t.slug;
              return (
                <button
                  key={t.slug}
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCat(t.slug)}
                  className={`rounded-full border px-4 py-2 text-[12.5px] font-semibold transition-all duration-300 ${
                    active
                      ? "border-teal-bright bg-teal-bright text-ink"
                      : "border-ivory/15 text-ivory/65 hover:border-ivory/40 hover:text-ivory"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="w-full lg:w-[340px]">
          <label htmlFor="product-search" className="eyebrow text-silver">
            Search {activeLabel ? `within ${activeLabel}` : "the library"}
          </label>
          <div className="relative mt-3 flex items-center gap-3 border-b border-ivory/25 pb-2 focus-within:border-teal-bright">
            <Search className="h-[17px] w-[17px] shrink-0 text-teal-bright" strokeWidth={1.75} />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(compact ? 12 : 24);
              }}
              placeholder="e.g. Paracetamol, binder, Vitamin D3…"
              className="w-full bg-transparent text-[15px] text-ivory placeholder:text-ivory/35 focus:outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-silver transition-colors hover:text-ivory">
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* family chips */}
      {families.length > 1 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-[12.5px]">
          <span className="eyebrow text-silver/70">Family</span>
          <button
            onClick={() => setFamily("all")}
            className={`transition-colors ${family === "all" ? "font-semibold text-teal-bright" : "text-ivory/55 hover:text-ivory"}`}
          >
            All
          </button>
          {families.slice(0, 10).map(([f, n]) => (
            <button
              key={f}
              onClick={() => setFamily(f === family ? "all" : f)}
              className={`transition-colors ${family === f ? "font-semibold text-teal-bright" : "text-ivory/55 hover:text-ivory"}`}
            >
              {f} <span className="tnum opacity-50">{n}</span>
            </button>
          ))}
        </div>
      )}

      {/* result count */}
      <div className="flex items-baseline justify-between py-5">
        <p className="text-[12.5px] text-silver" aria-live="polite">
          <span className="tnum font-bold text-ivory">{filtered.length}</span> {filtered.length === 1 ? "product" : "products"}
          {query && <> for “<span className="text-ivory/85">{query}</span>”</>}
          {family !== "all" && <> · {family}</>}
        </p>
        {showHeroCounts && (
          <p className="hidden text-[12px] text-silver/70 sm:block">
            Availability confirmed per enquiry against qualified sources
          </p>
        )}
      </div>

      {/* results */}
      {visible.length === 0 ? (
        <div className="border border-ivory/[0.1] px-8 py-16 text-center">
          <p className="font-display text-[1.8rem] italic text-ivory/85">Nothing matched that search.</p>
          <p className="mx-auto mt-3 max-w-[420px] text-[14px] leading-relaxed text-ivory/60">
            Our listed library is a selection, not a limit — send us the requirement and we will confirm sourcing for it.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setQuery("");
                setFamily("all");
                setCat("all");
              }}
              className="rounded-full border border-ivory/20 px-5 py-2.5 text-[12px] font-bold uppercase tracking-label text-ivory/80 transition-colors hover:border-teal-bright hover:text-teal-bright"
            >
              Reset filters
            </button>
            <Link href="/request-a-quote" className="rounded-full bg-teal-bright px-5 py-2.5 text-[12px] font-bold uppercase tracking-label text-ink">
              Request this product
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-1 border-l border-t border-ivory/[0.09] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence initial={false}>
              {visible.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: Math.min(i % 24, 10) * 0.018 } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="group border-b border-r border-ivory/[0.09]"
                >
                  <ProductCell p={p} categories={categories} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {filtered.length > visible.length && (
            <div className="mt-10 flex justify-center">
              <button
                onClick={() => setLimit((l) => l + 24)}
                className="group inline-flex items-center gap-3 rounded-full border border-ivory/20 px-7 py-3.5 text-[12px] font-bold uppercase tracking-label text-ivory/85 transition-all duration-500 hover:border-teal-bright hover:text-teal-bright"
              >
                Show more
                <span className="tnum text-teal-bright">{filtered.length - visible.length}</span> remaining
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ProductCell({ p, categories }: { p: Product; categories: ProductCategory[] }) {
  const cat = categories.find((c) => c.slug === p.category);
  return (
    <Link
      href={`/request-a-quote?product=${encodeURIComponent(p.name)}&category=${p.category}`}
      className="relative block h-full p-5 transition-colors duration-500 hover:bg-ivory/[0.045]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="tnum text-[10.5px] font-bold tracking-label text-teal-bright/85">{cat?.index}</span>
        <ArrowUpRight
          className="h-4 w-4 -translate-x-1 translate-y-1 text-teal-bright opacity-0 transition-all duration-500 ease-expo group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
          strokeWidth={2}
        />
      </div>
      <h3 className="mt-3 font-display text-[1.4rem] leading-[1.08] tracking-[-0.01em] text-ivory">{p.name}</h3>
      <p className="mt-2 text-[12.5px] font-semibold text-ivory/55">{p.family}</p>
      {p.meta && <p className="mt-1 text-[12px] text-silver">{p.meta}</p>}
      {p.descriptors && p.descriptors.length > 0 && (
        <p className="mt-2.5 flex flex-wrap gap-1.5">
          {p.descriptors.slice(0, 4).map((d) => (
            <span key={d} className="rounded-full border border-ivory/12 px-2.5 py-[3px] text-[10.5px] font-semibold text-ivory/60">
              {d}
            </span>
          ))}
        </p>
      )}
      <span className="mt-4 block text-[10.5px] font-bold uppercase tracking-label text-silver/60 transition-colors group-hover:text-teal-bright">
        Enquire →
      </span>
    </Link>
  );
}
