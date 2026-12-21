import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import { Reveal } from "@/components/animations/Reveal";
import { publicPageBySlug } from "@/lib/cms/public";
import { parseJson } from "@/lib/cms/db";
import type { Block } from "@/lib/cms/blocks";

export const dynamic = "force-dynamic";

function blocks(row: { blocks_published: string }): Block[] {
  return parseJson<Block[]>(row.blocks_published, []).filter((b) => b && typeof b === "object" && "type" in b);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await publicPageBySlug(slug);
  if (!page) return { title: "Page not found" };
  const title = page.meta_title || page.title;
  const description = page.meta_description || undefined;
  return {
    title,
    description,
    alternates: { canonical: page.canonical || `/p/${page.slug}` },
    robots: page.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: page.og_title || title,
      description: page.og_description || description,
      images: page.og_image ? [{ url: page.og_image }] : undefined,
    },
  };
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-t border-ink/15 py-6">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-6">
        <span className="font-display text-[clamp(1.3rem,1.8vw,1.7rem)] leading-[1.15] tracking-[-0.01em]">{q}</span>
        <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-teal-deep transition-transform duration-500 group-open:rotate-180" strokeWidth={1.8} />
      </summary>
      <p className="mt-3 max-w-[680px] text-[15.5px] leading-[1.75] text-ink/68">{a}</p>
    </details>
  );
}

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await publicPageBySlug(slug);
  if (!page) notFound();
  const list = blocks(page);

  return (
    <>
      <PageHero
        index="00"
        label="Live Pharma"
        title={page.title}
        italic=""
        lead={page.meta_description || ""}
        crumbs={[{ label: page.title }]}
      />

      <div className="bg-ivory text-ink">
        <div className="wrap max-w-[1120px] py-20 lg:py-28">
          {list.map((b, i) => {
            switch (b.type) {
              case "heading": {
                if (b.level === 1) {
                  return (
                    <Reveal key={b.id} className="mt-16 first:mt-0" y={24}>
                      <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[1.02] tracking-[-0.02em]">{b.text}</h1>
                    </Reveal>
                  );
                }
                const Tag = b.level === 2 ? "h2" : "h3";
                return (
                  <Reveal key={b.id} className="mt-16 first:mt-0" y={24}>
                    <Tag className={`font-display tracking-[-0.015em] ${b.level === 2 ? "text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.06]" : "text-[clamp(1.5rem,2.2vw,1.9rem)] leading-[1.1]"}`}>{b.text}</Tag>
                  </Reveal>
                );
              }
              case "paragraph":
                return (
                  <Reveal key={b.id} className="mt-6" y={18}>
                    <p className="max-w-[760px] text-[16.5px] leading-[1.8] text-ink/72">{b.text}</p>
                  </Reveal>
                );
              case "imageText":
                return (
                  <Reveal key={b.id} className="mt-14 grid grid-cols-1 items-center gap-8 border-t border-ink/15 pt-10 md:grid-cols-2 md:gap-12" y={28}>
                    <div className={b.layout === "left" ? "md:order-1" : "md:order-2"}>
                      {b.title && <h2 className="font-display text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[1.06] tracking-[-0.015em]">{b.title}</h2>}
                      {b.text && <p className="mt-4 text-[15.5px] leading-[1.78] text-ink/70 whitespace-pre-line">{b.text}</p>}
                    </div>
                    <div className={`relative aspect-[4/3] overflow-hidden bg-mist ${b.layout === "left" ? "md:order-2" : "md:order-1"}`}>
                      {b.image ? (
                        <Image src={b.image} alt={b.imageAlt || b.title || ""} fill sizes="(min-width:768px) 46vw, 100vw" className="object-cover" />
                      ) : null}
                    </div>
                  </Reveal>
                );
              case "list":
                return (
                  <Reveal key={b.id} className="mt-12" y={20}>
                    {b.title && <h2 className="font-display text-[clamp(1.7rem,2.4vw,2.2rem)] leading-[1.08]">{b.title}</h2>}
                    <ul className="mt-5 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                      {b.items.map((it, idx) => (
                        <li key={idx} className="flex items-baseline gap-4 border-t border-ink/12 py-4 text-[15px] leading-relaxed text-ink/75">
                          <span className="tnum text-[11px] font-bold tracking-label text-teal-deep">{String(idx + 1).padStart(2, "0")}</span>
                          {it}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                );
              case "cards":
                return (
                  <div key={b.id} className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {b.items.map((c, idx) => (
                      <Reveal key={idx} className="border border-ink/12 bg-white/60 p-6" y={22} delay={idx * 0.05}>
                        <p className="tnum text-[11px] font-bold tracking-label text-teal-deep">{String(idx + 1).padStart(2, "0")}</p>
                        <h3 className="mt-3 font-display text-[1.5rem] leading-[1.1]">{c.title}</h3>
                        <p className="mt-2.5 text-[14px] leading-relaxed text-ink/65">{c.text}</p>
                      </Reveal>
                    ))}
                  </div>
                );
              case "quote":
                return (
                  <Reveal key={b.id} className="mt-12 border-l-2 border-teal-deep bg-teal-deep/[0.06] p-7" y={20}>
                    <p className="font-display text-[clamp(1.5rem,2.2vw,2rem)] italic leading-[1.3] text-ink/88">“{b.text}”</p>
                  </Reveal>
                );
              case "cta":
                return (
                  <Reveal key={b.id} className="mt-16 flex flex-col items-start justify-between gap-6 border border-ink/15 bg-ink p-8 text-ivory sm:flex-row sm:items-center lg:p-10" y={24}>
                    <div>
                      {b.title && <h2 className="font-display text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[1.06]">{b.title}</h2>}
                      {b.text && <p className="mt-2 max-w-[520px] text-[14.5px] leading-relaxed text-ivory/65">{b.text}</p>}
                    </div>
                    {b.href.startsWith("/") ? (
                      <Link href={b.href} className="btn btn-teal shrink-0">
                        <span className="btn-label">{b.label}</span>
                        <span className="btn-label-ghost" aria-hidden="true">{b.label}</span>
                        <span className="btn-arrow"><ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} /><ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} /></span>
                      </Link>
                    ) : (
                      <a href={b.href} className="btn btn-teal shrink-0">
                        <span className="btn-label">{b.label}</span>
                        <span className="btn-label-ghost" aria-hidden="true">{b.label}</span>
                        <span className="btn-arrow"><ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} /><ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} /></span>
                      </a>
                    )}
                  </Reveal>
                );
              case "faq":
                return (
                  <div key={b.id} className="mt-14 border-b border-ink/15">
                    {b.items.map((it, idx) => (
                      <FaqItem key={idx} q={it.q} a={it.a} />
                    ))}
                  </div>
                );
              default:
                return null;
            }
          })}
          {list.length === 0 && (
            <p className="font-display text-[2rem] italic text-ink/50">This page doesn’t have any content sections yet.</p>
          )}
        </div>
      </div>

      <PrimaryCTA />
    </>
  );
}
