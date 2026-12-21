"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import type { ProductCategory } from "@/lib/types";
import { SectionMeta } from "@/components/shared/SectionMeta";

/* ------------------------------------------------------------------ */
/*  Panels — four deliberately different compositions, each sized in   */
/*  vw units so they always fit the pinned viewport.                    */
/* ------------------------------------------------------------------ */

function Chip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-ivory/20 px-3 py-[6px] text-[clamp(10px,0.78vw,12px)] font-semibold text-ivory/80 transition-colors duration-300 hover:border-teal-bright hover:text-ivory">
      {label}
    </span>
  );
}

function ExploreLink({ slug, label }: { slug: string; label: string }) {
  return (
    <Link
      href={`/products/${slug}`}
      className="group inline-flex items-center gap-2.5 text-[11.5px] font-bold uppercase tracking-label text-teal-bright"
    >
      <span className="link-line pb-1">{label}</span>
      <span className="grid h-8 w-8 place-items-center rounded-full border border-teal-bright/40 transition-all duration-500 ease-expo group-hover:bg-teal-bright group-hover:text-ink">
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:rotate-45" strokeWidth={2} />
      </span>
    </Link>
  );
}

function PanelLabel({ index, kicker }: { index: string; kicker: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">{index}</span>
      <span className="h-px w-10 bg-ivory/30" />
      <span className="eyebrow text-ivory/60">{kicker}</span>
    </div>
  );
}

/* ---------------- 01 · APIs — text left / tall image right ---------------- */
function PanelApi({ c }: { c: ProductCategory }) {
  return (
    <div className="relative mx-auto grid h-full w-[90vw] grid-cols-12 items-center gap-[2.5vw] pt-[var(--header-h)]">
      <div className="col-span-7">
        <PanelLabel index={c.index} kicker="Active Pharmaceutical Ingredients" />
        <h3 data-panel-title className="mt-[1.8vh] font-sans text-[clamp(4rem,8.2vw,9.6rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em]">
          APIs<span className="text-teal-bright">.</span>
        </h3>
        <p className="mt-[1.4vh] font-display text-[clamp(1.4rem,2vw,2.1rem)] italic leading-tight text-ivory/90">{c.tagline}</p>
        <p className="mt-[1.8vh] max-w-[30vw] text-[clamp(13px,1vw,15.5px)] leading-relaxed text-ivory/65">{c.summary}</p>
        <div className="mt-[2.2vh] flex max-w-[31vw] flex-wrap gap-2">
          {c.examples.map((e) => (
            <Chip key={e} label={e} />
          ))}
        </div>
        <div className="mt-[2.8vh]">
          <ExploreLink slug={c.slug} label="Explore APIs" />
        </div>
      </div>

      <div className="relative col-span-5 flex h-full items-center justify-end">
        <span aria-hidden="true" className="absolute -right-3 top-[6vh] select-none font-display text-[17vw] leading-none text-ivory/[0.05]">01</span>
        <div className="relative h-[74vh] w-[27vw] overflow-hidden" data-panel-img>
          <Image src={c.image} alt={c.imageAlt} fill sizes="30vw" className="scale-[1.12] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-bright" />
            <span className="text-[10px] font-bold uppercase tracking-label text-ivory/80">Reactor suite · API synthesis</span>
          </div>
        </div>
        {/* floating plate */}
        <div className="absolute bottom-[9vh] left-0 w-[10.5vw] min-w-[150px] border border-ivory/15 bg-ink-950/85 p-4 backdrop-blur-sm">
          <p className="text-[10px] font-bold uppercase tracking-label text-silver">Families traded</p>
          <p className="mt-1 font-display text-[2.2vw] leading-none text-ivory">06<span className="text-teal-bright">+</span></p>
          <p className="mt-1.5 text-[11px] leading-snug text-ivory/60">Therapeutic families, multi-source qualified.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 02 · Intermediates — image left, type overlaps ---------------- */
function PanelIntermediates({ c }: { c: ProductCategory }) {
  return (
    <div className="relative mx-auto h-full w-[90vw] pt-[var(--header-h)]">
      <div className="grid h-full grid-cols-12 items-center gap-0">
        <div className="relative col-span-6 h-full">
          <div className="absolute left-0 top-1/2 h-[72vh] w-[36vw] -translate-y-1/2 overflow-hidden" data-panel-img>
            <Image src={c.image} alt={c.imageAlt} fill sizes="38vw" className="scale-[1.1] object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <span className="text-[10px] font-bold uppercase tracking-label text-ivory/85">Synthesis plant · aerial</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 col-span-7 -ml-[6vw]">
          <div className="border border-ivory/[0.08] bg-ink-950/55 p-[2.2vw] backdrop-blur-[2px]">
            <PanelLabel index={c.index} kicker="Key Starting Materials" />
            <h3 data-panel-title className="mt-[1.4vh] font-display text-[clamp(3.2rem,5.8vw,7rem)] leading-[0.92] tracking-[-0.025em]">
              Intermediates<span className="italic text-teal-bright">.</span>
            </h3>
            <p className="mt-[1vh] font-display text-[clamp(1.3rem,1.8vw,1.9rem)] italic text-ivory/85">{c.tagline}</p>
            <p className="mt-[1.6vh] max-w-[30vw] text-[clamp(13px,1vw,15px)] leading-relaxed text-ivory/65">{c.summary}</p>

            <div className="mt-[2vh] grid max-w-[32vw] grid-cols-2 gap-x-8">
              {c.examples.map((e, i) => (
                <div key={e} className="flex items-baseline gap-3 border-b border-ivory/10 py-[1vh]">
                  <span className="tnum text-[10px] font-bold tracking-label text-teal-bright/80">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[clamp(12px,0.9vw,13.5px)] font-semibold text-ivory/80">{e}</span>
                </div>
              ))}
            </div>
            <div className="mt-[2.4vh]">
              <ExploreLink slug={c.slug} label="Explore Intermediates" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 03 · Excipients — centred serif, wide banner ---------------- */
function PanelExcipients({ c }: { c: ProductCategory }) {
  return (
    <div className="relative mx-auto flex h-full w-[90vw] flex-col pt-[calc(var(--header-h)+1.5vh)]">
      <div className="flex w-full items-center justify-between">
        <PanelLabel index={c.index} kicker="Functional Excipients" />
        <span className="eyebrow hidden text-ivory/40 xl:block">Fillers · Binders · Disintegrants · Lubricants · Coatings</span>
      </div>

      <div className="mt-[1.6vh] text-center">
        <h3 data-panel-title className="font-display text-[clamp(4.2rem,9.6vw,10.6rem)] leading-[0.84] tracking-[-0.03em]">
          Excipients<span className="italic text-teal-bright">,</span>
        </h3>
        <p className="mx-auto mt-[1.2vh] max-w-[36vw] font-display text-[clamp(1.3rem,1.9vw,2rem)] italic leading-tight text-ivory/85">
          {c.tagline}
        </p>
      </div>

      <div className="mt-auto flex w-full items-center gap-[2.4vw] pb-[3.2vh]">
        <div className="w-[15vw] shrink-0">
          <p className="text-[clamp(12px,0.95vw,14px)] leading-relaxed text-ivory/60">
            <span className="font-semibold text-ivory/85">Grade is the product.</span> Every enquiry is mapped to grade code, pharmacopoeia and process context.
          </p>
          <div className="mt-[2vh]">
            <ExploreLink slug={c.slug} label="Explore Excipients" />
          </div>
        </div>
        <div className="relative h-[30vh] flex-1 overflow-hidden" data-panel-img>
          <Image src={c.image} alt={c.imageAlt} fill sizes="55vw" className="scale-[1.1] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
          <div className="absolute bottom-3.5 left-4">
            <span className="text-[10px] font-bold uppercase tracking-label text-ivory/85">Bulk actives · Development to commercial lots</span>
          </div>
        </div>
        <div className="w-[14vw] shrink-0">
          <ul className="space-y-[1vh]">
            {c.examples.slice(0, 4).map((e) => (
              <li key={e} className="flex items-center gap-2.5 text-[clamp(11.5px,0.88vw,13px)] font-semibold text-ivory/75">
                <span className="h-px w-4 shrink-0 bg-teal-bright/70" />
                {e}
              </li>
            ))}
            <li className="pt-1 text-[10px] font-bold uppercase tracking-label text-silver">+ many more grades</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 04 · Finished Formulations — split + wide strip ---------------- */
function PanelFinished({ c }: { c: ProductCategory }) {
  return (
    <div className="relative mx-auto h-full w-[90vw] pt-[calc(var(--header-h)+1vh)]">
      <span aria-hidden="true" className="absolute right-0 top-[10vh] select-none font-display text-[14vw] italic leading-none text-ivory/[0.05]">04</span>

      <div className="grid h-full grid-cols-12 grid-rows-[auto_1fr_auto] gap-x-[2.4vw]">
        <div className="col-span-12">
          <PanelLabel index={c.index} kicker="Finished Dosage Forms · Partner-manufactured" />
        </div>

        <div className="col-span-7 self-center">
          <h3 data-panel-title className="font-sans text-[clamp(2.9rem,5.4vw,6.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
            Finished
            <br />
            <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">Formulations.</span>
          </h3>
          <p className="mt-[1.6vh] max-w-[28vw] text-[clamp(13px,1vw,15px)] leading-relaxed text-ivory/65">{c.summary}</p>
        </div>

        <div className="col-span-5 self-center pl-[1vw]">
          <p className="font-display text-[clamp(1.3rem,1.6vw,1.75rem)] italic leading-snug text-ivory/85">{c.tagline}</p>
          <div className="mt-[1.6vh] grid grid-cols-2 gap-x-6">
            {c.examples.map((e) => (
              <div key={e} className="border-b border-ivory/10 py-[0.9vh] text-[clamp(11.5px,0.88vw,13px)] font-semibold text-ivory/75">
                {e}
              </div>
            ))}
          </div>
          <div className="mt-[2vh]">
            <ExploreLink slug={c.slug} label="Explore Finished Formulations" />
          </div>
        </div>

        <div className="col-span-12 relative mb-[3vh] h-[26vh] overflow-hidden">
          <div className="absolute inset-0" data-panel-img>
            <Image src={c.image} alt={c.imageAlt} fill sizes="90vw" className="scale-[1.1] object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-ink/60" />
          </div>
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
            <span className="text-[10px] font-bold uppercase tracking-label text-ivory/85">Blister packaging line · GMP partner facility</span>
            <div className="hidden gap-2 md:flex">
              {["Tablets", "Capsules", "Injectables", "Liquids", "Topicals"].map((f) => (
                <span key={f} className="rounded-full border border-ivory/25 bg-ink/40 px-3 py-1 text-[10.5px] font-semibold text-ivory/85 backdrop-blur-sm">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const panels = [PanelApi, PanelIntermediates, PanelExcipients, PanelFinished];

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export type UniverseContent = {
  metaLabel: string;
  kicker: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  scrollHint: string;
};

const UNI_FALLBACK: UniverseContent = {
  metaLabel: "Product Universe",
  kicker: "Four categories. One supply chain.",
  titleLine1: "The Product",
  titleLine2: "Universe",
  description:
    "Follow the molecule from its first building block to the finished dose. Each category is a different craft — sourced, verified and moved with its documents in order.",
  scrollHint: "Scroll to travel",
};

export default function ProductUniverse({ categories, content }: { categories: ProductCategory[]; content?: UniverseContent }) {
  const uc = { ...UNI_FALLBACK, ...(content || {}) } as UniverseContent;
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!root || !pin || !track) return;
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const distance = () => track.scrollWidth - window.innerWidth;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => "+=" + distance(),
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        /* horizontal travel */
        tl.to(track, { x: () => -distance(), duration: 1 }, 0);

        /* progress indicator */
        tl.fromTo("[data-pu-progress]", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

        /* counter: 00 → 04 */
        const counter = root.querySelector<HTMLElement>("[data-pu-counter]");
        const tick = { v: 0 };
        tl.to(
          tick,
          {
            v: 4,
            duration: 1,
            onUpdate: () => {
              if (counter) counter.textContent = String(Math.round(tick.v)).padStart(2, "0");
            },
          },
          0
        );

        /* per-panel content entrance + image drift */
        const slides = Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
        slides.forEach((slide, i) => {
          if (i === 0) return; // intro panel
          const pos = (i - 1) / (slides.length - 1);
          const content = slide.querySelectorAll<HTMLElement>("[data-slide-content]");
          const img = slide.querySelector<HTMLElement>("[data-panel-img]");

          tl.fromTo(
            content,
            { y: 70, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.09, ease: "power2.out", stagger: 0.02 },
            Math.max(0, pos - 0.07)
          );
          if (img) {
            tl.fromTo(img, { xPercent: 8 }, { xPercent: -8, duration: 0.24, ease: "power1.out" }, Math.max(0, pos - 0.12));
          }
        });

        return () => {};
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-m-panel]").forEach((p) => {
          gsap.fromTo(
            p,
            { opacity: 0, y: 44 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: "expo.out",
              scrollTrigger: { trigger: p, start: "top 86%", once: true },
            }
          );
        });
        return () => {};
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <>
      {/* ============================= DESKTOP ============================= */}
      <section ref={rootRef} id="universe" className="relative hidden bg-ink-950 text-ivory lg:block" aria-label="Product Universe">
        <div ref={pinRef} className="relative h-[100svh] overflow-hidden">
          {/* header strip */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-[5vw] pt-[92px]">
            <SectionMeta index="03" label={uc.metaLabel} />
            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-label text-ivory/50">
              <span className="tnum text-ivory">
                <span data-pu-counter>00</span> / 04
              </span>
              <span className="h-px w-16 overflow-hidden bg-white/15">
                <span data-pu-progress className="block h-full w-full origin-left bg-teal-bright" />
              </span>
            </div>
          </div>

          {/* faint vertical guide */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[5vw] hidden w-px bg-ivory/[0.05] xl:block" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-[5vw] hidden w-px bg-ivory/[0.05] xl:block" />

          {/* horizontal track */}
          <div ref={trackRef} className="flex h-full w-max will-change-transform">
            {/* Intro panel */}
            <div data-slide className="relative h-full w-screen shrink-0">
              <div className="mx-auto flex h-full w-[90vw] flex-col justify-center pt-[var(--header-h)]">
                <p className="eyebrow flex items-center gap-3 text-teal-bright">
                  <span className="h-px w-10 bg-teal-bright" /> {uc.kicker}
                </p>
                <h2 className="mt-[2.4vh] font-sans text-[clamp(3.4rem,6.8vw,8rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.04em]">
                  {uc.titleLine1}
                  <br />
                  <span className="font-display !font-normal normal-case italic tracking-[-0.02em]">{uc.titleLine2}</span>
                </h2>
                <div className="mt-[3vh] flex items-end gap-12">
                  <p className="max-w-[30vw] text-[clamp(13.5px,1.05vw,16px)] leading-relaxed text-ivory/65">{uc.description}</p>
                  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-label text-ivory/50">
                    <span className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20">
                      <ArrowRight className="h-4 w-4 text-teal-bright" strokeWidth={1.75} />
                    </span>
                    Scroll to travel
                  </div>
                </div>

                {/* category index */}
                <div className="mt-[4.5vh] grid max-w-[56vw] grid-cols-4 border-t border-ivory/12 pt-[1.6vh]">
                  {categories.map((c) => (
                    <div key={c.slug} className="pr-4">
                      <span className="tnum block text-[11px] font-bold tracking-label text-teal-bright">{c.index}</span>
                      <span className="mt-1.5 block font-display text-[clamp(1.1rem,1.35vw,1.5rem)] italic leading-tight text-ivory/90">{c.display}</span>
                      <span className="mt-1 hidden text-[12px] leading-snug text-ivory/45 xl:block">{c.tagline}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Category panels */}
            {categories.map((c, i) => {
              const Panel = panels[i % panels.length];
              return (
                <div key={c.slug} data-slide className="h-full w-screen shrink-0 overflow-hidden">
                  <div data-slide-content className="h-full w-full">
                    <Panel c={c} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================= MOBILE ============================= */}
      <section id="universe" className="relative bg-ink-950 px-5 py-20 text-ivory lg:hidden" aria-label="Product Universe">
        <SectionMeta index="03" label={uc.metaLabel} />
        <h2 className="d-2 mt-5 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
          {uc.titleLine1}
          <br />
          <span className="font-display !font-normal normal-case italic tracking-[-0.02em]">{uc.titleLine2}</span>
        </h2>
        <p className="mt-4 max-w-[420px] text-[15px] leading-relaxed text-ivory/65">{uc.description}</p>

        <div className="mt-12 space-y-16">
          {categories.map((c) => (
            <article key={c.slug} data-m-panel className="border-t border-ivory/12 pt-6">
              <div className="flex items-center justify-between">
                <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">{c.index} / 04</span>
                <span className="eyebrow text-ivory/45">{c.code}</span>
              </div>
              <h3 className="mt-4 font-sans text-[2.4rem] font-extrabold uppercase leading-[0.95] tracking-[-0.03em]">
                {c.display === "Finished Formulations" ? (
                  <>
                    Finished
                    <br />
                    <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">Formulations</span>
                  </>
                ) : (
                  c.display
                )}
              </h3>
              <div className="relative mt-5 aspect-[4/3] overflow-hidden">
                <Image src={c.image} alt={c.imageAlt} fill sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              </div>
              <p className="mt-5 font-display text-[1.35rem] italic leading-snug text-ivory/90">{c.tagline}</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-ivory/65">{c.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {c.examples.slice(0, 5).map((e) => (
                  <Chip key={e} label={e} />
                ))}
              </div>
              <div className="mt-6">
                <ExploreLink slug={c.slug} label={`Explore ${c.display}`} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
