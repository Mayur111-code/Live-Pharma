import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import { Reveal } from "@/components/animations/Reveal";
import { publicPostBySlug, publicPosts } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await publicPostBySlug(slug);
  if (!r) return { title: "Resources" };
  return {
    title: r.seo.title,
    description: r.seo.description,
    alternates: { canonical: `/resources/${r.slug}` },
    openGraph: { title: r.seo.title, description: r.seo.description, type: "article", images: r.seo.ogImage ? [{ url: r.seo.ogImage }] : undefined },
  };
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function ResourceArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await publicPostBySlug(slug);
  if (!r) notFound();

  const more = (await publicPosts())
    .filter((x) => x.slug !== r.slug)
    .slice(0, 2);

  return (
    <>
      <article>
        <header className="relative overflow-hidden bg-ink text-ivory">
          <div className="absolute inset-0 opacity-30" aria-hidden="true">
            <Image src={r.image.src} alt="" fill priority sizes="100vw" className="object-cover object-center" />
            <div className="absolute inset-0 bg-ink/70" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/70" />
          </div>
          <div className="wrap relative pb-16 pt-[calc(var(--header-h)+84px)] lg:pb-20 lg:pt-[calc(var(--header-h)+110px)]">
            <Link href="/resources" className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-label text-silver transition-colors hover:text-teal-bright">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} /> All resources
            </Link>
            <div className="mt-10 flex flex-wrap items-center gap-4 text-[11px] font-bold uppercase tracking-label">
              <span className="rounded-full border border-teal-bright/40 px-3.5 py-1.5 text-teal-bright">{r.category}</span>
              <span className="text-ivory/55">{fmtDate(r.date)}</span>
              <span className="h-1 w-1 rounded-full bg-ivory/30" />
              <span className="text-ivory/55">{r.readTime}</span>
            </div>
            <h1 className="d-2 mt-6 max-w-[980px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
              {r.title}
            </h1>
            <p className="lead mt-6 max-w-[620px] text-ivory/70">{r.intro}</p>
          </div>
        </header>

        <div className="bg-ivory text-ink">
          <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12 py-20 lg:gap-x-10 lg:py-28">
            <div className="col-span-12 lg:col-span-7 lg:col-start-2">
              {r.sections.map((s, i) => (
                <Reveal key={s.heading} className="group grid grid-cols-[52px_1fr] gap-x-4 gap-y-2 border-t border-ink/15 py-9 first:border-t-0 first:pt-0 lg:grid-cols-[90px_1fr]" y={28} delay={0.02}>
                  <span className="tnum pt-1.5 text-[11px] font-bold tracking-label text-teal-deep">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h2 className="font-display text-[clamp(1.7rem,2.4vw,2.3rem)] leading-[1.06] tracking-[-0.01em]">{s.heading}</h2>
                    <p className="mt-3 max-w-[620px] text-[16px] leading-[1.75] text-ink/70">{s.body}</p>
                  </div>
                </Reveal>
              ))}

              {r.takeaway && (
                <Reveal className="mt-6 border-l-2 border-teal-deep bg-teal-deep/[0.06] p-6 lg:p-8" y={24}>
                  <p className="eyebrow text-teal-deep">The takeaway</p>
                  <p className="mt-3 font-display text-[clamp(1.4rem,1.9vw,1.9rem)] italic leading-[1.25] text-ink/90">“{r.takeaway}”</p>
                </Reveal>
              )}
            </div>

            <aside className="col-span-12 lg:col-span-3 lg:col-start-10">
              <div className="lg:sticky lg:top-28">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={r.image.src} alt={r.image.alt} fill sizes="(min-width:1024px) 26vw, 100vw" className="object-cover" />
                </div>
                <div className="mt-6 border-t border-ink/15 pt-5">
                  <p className="eyebrow text-ink/45">Filed under</p>
                  <p className="mt-2 text-[14px] font-semibold text-ink/80">{r.category}</p>
                </div>
                {r.tags.length > 0 && (
                  <div className="mt-6 border-t border-ink/15 pt-5">
                    <p className="eyebrow text-ink/45">Tags</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {r.tags.map((t) => (
                        <span key={t} className="rounded-full border border-ink/20 px-3 py-1 text-[11.5px] font-semibold text-ink/70">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-6 border-t border-ink/15 pt-5">
                  <p className="eyebrow text-ink/45">Have a matching requirement?</p>
                  <Link href="/request-a-quote" className="btn btn-dark mt-4 !h-[48px] !w-full !px-6">
                    <span className="btn-label">Request a Quote</span>
                    <span className="btn-label-ghost" aria-hidden="true">Request a Quote</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="bg-ink text-ivory">
          <div className="wrap border-t border-ivory/[0.08] py-16 lg:py-20">
            <p className="eyebrow text-silver">Keep reading</p>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {more.map((m) => (
                <Link key={m.slug} href={`/resources/${m.slug}`} className="group flex items-center gap-6 border border-ivory/12 p-6 transition-colors duration-500 hover:border-teal-bright/50">
                  <div className="relative h-24 w-32 shrink-0 overflow-hidden sm:h-28 sm:w-40">
                    <Image src={m.image.src} alt="" fill sizes="160px" className="object-cover transition-transform duration-[1200ms] ease-expo group-hover:scale-105" />
                  </div>
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-label text-teal-bright">{m.category}</p>
                    <h3 className="mt-2 font-display text-[1.45rem] leading-[1.08] text-ivory">{m.title}</h3>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-label text-silver">
                      Read <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <PrimaryCTA />
    </>
  );
}
