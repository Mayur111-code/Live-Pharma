import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import PrimaryCTA from "@/components/shared/PrimaryCTA";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/services", { title: "Services", description: "LIVE PHARMA capabilities: global sourcing, supply & distribution, bulk enquiries and documentation support — the full arc of a pharmaceutical requirement." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/services" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

type ServicesContent = {
  hero: { index: string; label: string; title: string; italic: string; lead: string; image: { src: string; alt: string } };
  intro: { headline: string[]; body: string };
  services: {
    id: string;
    index: string;
    title: string;
    lead: string;
    body: string;
    deliverables: string[];
    image: { src: string; alt: string };
    visible: boolean;
  }[];
  cta: { eyebrow: string; title: string; body: string };
};

export default async function ServicesPage() {
  const c = await getContent("servicesContent");
  const services = (c.services || []).filter((s) => s.visible !== false);
  const hero = c.hero;
  return (
    <>
      <PageHero
        index={hero.index}
        label={hero.label}
        title={hero.title}
        italic={hero.italic}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Services" }]}
      />

      {/* intro */}
      <section className="bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-8 py-20 lg:gap-x-10 lg:py-28">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="d-2 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
              {c.intro.headline.map((line, i) => (
                <SplitText key={i} as="span" text={line} onScroll delay={i * 0.08} className="block" />
              ))}
            </h2>
          </div>
          <Reveal className="col-span-12 self-end lg:col-span-4 lg:col-start-9" delay={0.12}>
            <p className="body-copy text-ink/65">{c.intro.body}</p>
          </Reveal>
        </div>
      </section>

      {/* service blocks */}
      {services.map((s, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={s.id} id={s.id} className={`relative overflow-hidden ${i % 2 === 0 ? "bg-ivory text-ink" : "bg-ink text-ivory"}`}>
            <div className="wrap grid grid-cols-12 items-center gap-x-6 gap-y-12 py-20 lg:gap-x-10 lg:py-28">
              <div className={`col-span-12 lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
                <div className="group relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    fill
                    sizes="(min-width:1024px) 40vw, 100vw"
                    className="object-cover transition-transform duration-[1500ms] ease-expo group-hover:scale-[1.05]"
                  />
                  <div className={`absolute inset-0 ${i % 2 === 0 ? "bg-gradient-to-t from-ink/45 via-transparent to-transparent" : "bg-gradient-to-t from-ink-950/60 via-transparent to-transparent"}`} />
                  <span className={`absolute left-5 top-5 rounded-full border px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-label backdrop-blur-sm ${i % 2 === 0 ? "border-ivory/30 bg-ink/35 text-ivory/90" : "border-ivory/25 bg-ink/40 text-ivory/85"}`}>
                    Capability {s.index}
                  </span>
                </div>
              </div>

              <div className={`col-span-12 lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                <SectionMeta index={s.index} label={`0${i + 1} / 0${services.length}`} tone={i % 2 === 0 ? "light" : "dark"} />
                <h2 className="d-2 mt-5 font-display">{s.title}</h2>
                <p className={`mt-3 font-display text-[clamp(1.3rem,1.8vw,1.8rem)] italic ${i % 2 === 0 ? "text-teal-deep" : "text-teal-bright"}`}>{s.lead}</p>
                <Reveal className="mt-5 max-w-[540px]" delay={0.08}>
                  <p className={`body-copy ${i % 2 === 0 ? "text-ink/68" : "text-ivory/68"}`}>{s.body}</p>
                </Reveal>

                <Reveal className="mt-7" delay={0.14}>
                  <p className={`eyebrow ${i % 2 === 0 ? "text-ink/45" : "text-silver"}`}>What you receive</p>
                  <ul className={`mt-3 divide-y ${i % 2 === 0 ? "divide-ink/10" : "divide-ivory/10"}`}>
                    {s.deliverables.map((d, di) => (
                      <li key={d} className="flex items-center justify-between gap-4 py-3">
                        <span className={`text-[14.5px] font-semibold ${i % 2 === 0 ? "text-ink/85" : "text-ivory/85"}`}>{d}</span>
                        <span className={`tnum text-[11px] font-bold tracking-label ${i % 2 === 0 ? "text-teal-deep" : "text-teal-bright"}`}>{String(di + 1).padStart(2, "0")}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal className="mt-8" delay={0.2}>
                  <Link href="/request-a-quote" className="group inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-label text-teal-bright">
                    <span className="link-line pb-1">Start an enquiry</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
                  </Link>
                </Reveal>
              </div>
            </div>
          </section>
        );
      })}

      <PrimaryCTA eyebrow={c.cta.eyebrow} title={c.cta.title} body={c.cta.body} />
    </>
  );
}
