import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, publicPosts, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/resources", { title: "Resources", description: "Practical guides for pharmaceutical buyers from LIVE PHARMA — sourcing APIs, selecting excipient grades, reading certificates of analysis and more." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/resources" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

type ResourcesContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  cta: { eyebrow: string; title: string; body: string };
};

export default async function ResourcesPage() {
  const posts = await publicPosts();
  const [lead, ...rest] = posts;
  const content = await getContent("resourcesPageContent");
  const hero = content.hero;
  return (
    <>
      <PageHero
        index={hero.index}
        label={hero.label}
        title={hero.title}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Resources" }]}
      />

      <section className="bg-ivory text-ink">
        <div className="wrap pb-24 pt-16 lg:pb-32 lg:pt-20">
          <SectionMeta index="01" label="Latest" tone="light" />

          {!lead && (
            <p className="mt-10 max-w-[520px] font-display text-[1.9rem] italic text-ink/55">
              New guides are on the way. In the meantime, the enquiry desk is open.
            </p>
          )}

          {lead && (
            <Reveal className="mt-8" y={40}>
              <Link href={`/resources/${lead.slug}`} className="group grid grid-cols-12 gap-x-8 gap-y-8 border-t border-ink/15 pt-8">
                <div className="col-span-12 lg:col-span-7">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={lead.image.src} alt={lead.image.alt} fill sizes="(min-width:1024px) 56vw, 100vw" className="object-cover transition-transform duration-[1500ms] ease-expo group-hover:scale-[1.045]" />
                  </div>
                </div>
                <div className="col-span-12 flex flex-col justify-center lg:col-span-5">
                  <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-label">
                    <span className="text-teal-deep">{lead.category}</span>
                    <span className="h-px w-6 bg-ink/25" />
                    <span className="text-ink/45">{lead.readTime}</span>
                  </div>
                  <h2 className="mt-4 font-display text-[clamp(2rem,3vw,3rem)] leading-[1.02] tracking-[-0.015em] transition-transform duration-700 ease-expo group-hover:translate-x-1.5">
                    {lead.title}
                  </h2>
                  <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-ink/62">{lead.excerpt}</p>
                  <span className="mt-6 inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-label text-teal-deep">
                    <span className="link-line pb-1">Read the guide</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-3">
            {rest.map((r, i) => (
              <Reveal key={r.slug} delay={i * 0.07} y={36}>
                <Link href={`/resources/${r.slug}`} className="group block border-t border-ink/15 pt-6">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={r.image.src} alt={r.image.alt} fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-[1.05]" />
                  </div>
                  <div className="mt-5 flex items-center gap-3 text-[10.5px] font-bold uppercase tracking-label">
                    <span className="text-teal-deep">{r.category}</span>
                    <span className="h-px w-5 bg-ink/25" />
                    <span className="text-ink/45">{r.readTime}</span>
                  </div>
                  <h3 className="mt-3 font-display text-[1.6rem] leading-[1.08] tracking-[-0.01em] transition-colors duration-500 group-hover:text-teal-deep">
                    {r.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/58">{r.excerpt}</p>
                  <p className="mt-3 text-[11.5px] font-semibold uppercase tracking-wider text-ink/40">{fmtDate(r.date)}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PrimaryCTA
        eyebrow={content.cta?.eyebrow || "Beyond the reading"}
        title={content.cta?.title || "Have a question the guides *don't answer?*"}
        body={content.cta?.body || "The enquiry desk exists for exactly that. Ask in your own words."}
      />
    </>
  );
}
