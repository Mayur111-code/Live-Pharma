"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import ParallaxImage from "@/components/shared/ParallaxImage";
import { SectionMeta } from "@/components/shared/SectionMeta";
export type IntroContent = {
  metaLabel: string;
  metaNote: string;
  headline: { text: string; serif?: boolean }[];
  lead: string;
  leadEmphasis: string;
  body: string;
  linkLabel: string;
  linkHref: string;
  image: { src: string; alt: string };
  card: { number: string; label: string; body: string };
  ledger: { k: string; v: string }[];
};

export default function Introduction({ content }: { content: IntroContent }) {
  const ledger = content?.ledger?.length
    ? content.ledger
    : [
        { k: "Portfolio", v: "04 categories · 250+ molecules listed" },
        { k: "Enquiry desk", v: "Specifications reviewed before sourcing" },
        { k: "Documentation", v: "COA · MSDS · supporting records" },
        { k: "Reach", v: "India and international buyers" },
      ];
  const image = content?.image?.src ? content.image : { src: "/images/tubes-blue.jpg", alt: "Rack of analytical sample tubes on a blue-lit instrument" };
  const card = content?.card ?? { number: "04", label: "Product categories", body: "One connected supply chain across the molecule journey." };
  return (
    <section id="introduction" className="relative bg-ivory text-ink">
      {/* top ticker strip */}
      <div className="border-b border-ink/10">
        <div className="wrap flex items-center justify-between py-4">
          <SectionMeta index="01" label={content?.metaLabel || "Introduction"} tone="light" />
          <span className="eyebrow hidden text-ink/50 sm:block">{content?.metaNote || "The company in brief"}</span>
        </div>
      </div>

      <div className="wrap relative pb-24 pt-16 lg:pb-36 lg:pt-24">
        {/* oversized faint "01" in the margin */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-10 hidden select-none font-display text-[24vw] leading-none text-ink/[0.045] lg:block"
        >
          01
        </span>

        <div className="grid grid-cols-12 gap-x-6 gap-y-14 lg:gap-x-10">
          {/* headline block */}
          <div className="col-span-12 lg:col-span-7">
            <h2 className="d-1 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
              {(content?.headline?.length
                ? content.headline
                : [
                    { text: "Precision is", serif: false },
                    { text: "not a feature. *It is the*", serif: true },
                    { text: "starting point.", serif: false },
                  ]
              ).map((line, i) => (
                <SplitText
                  key={i}
                  as="span"
                  text={line.text}
                  onScroll
                  delay={i * 0.08}
                  className={line.serif ? "block font-display !font-normal normal-case tracking-[-0.02em] italic" : "block"}
                />
              ))}
            </h2>

            <Reveal className="mt-10 max-w-[540px]" delay={0.1}>
              <p className="lead text-ink/75">
                {content?.lead ||
                  "LIVE PHARMA is a pharmaceutical trading and distribution company connecting global buyers with qualified sources for active ingredients, intermediates, excipients and finished formulations."}
              </p>
              <p className="body-copy mt-5 text-ink/60">
                {content?.body ||
                  "We exist for the space between a requirement and its fulfilment — reading specifications carefully, verifying sources honestly and moving material with the paperwork in order."}
              </p>
            </Reveal>

            <Reveal className="mt-9" delay={0.18}>
              <Link href={content?.linkHref || "/about"} className="link-line text-[13px] font-bold uppercase tracking-label text-ink">
                {content?.linkLabel || "Read our story"} <ArrowUpRight className="h-4 w-4 text-teal-deep" strokeWidth={2} />
              </Link>
            </Reveal>
          </div>

          {/* image block — offset, smaller, dramatic */}
          <div className="col-span-12 lg:col-span-5 lg:pt-24">
            <div className="relative ml-auto w-full max-w-[420px]">
              <ParallaxImage
                src={image.src}
                alt={image.alt}
                className="aspect-[3/4] w-full"
                sizes="(min-width:1024px) 34vw, 90vw"
                strength={8}
              />
              {/* overlapping caption card */}
              <div className="absolute -bottom-8 -left-6 w-[210px] bg-ink p-5 text-ivory shadow-[0_24px_60px_-24px_rgba(6,18,27,0.5)] sm:-left-10">
                <p className="font-display text-[2.4rem] leading-none text-teal-bright">{card.number}</p>
                <p className="mt-2 text-[11px] font-bold uppercase tracking-label text-silver">{card.label}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ivory/70">{card.body}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ledger strip */}
        <Reveal className="mt-28 border-t border-ink/15 lg:mt-32" delay={0.05}>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8 pt-8 md:grid-cols-4">
            {ledger.map((row, i) => (
              <div key={row.k} className="group border-l border-ink/15 pl-5 transition-colors duration-500 hover:border-teal-deep">
                <dt className="eyebrow text-ink/45">{row.k}</dt>
                <dd className="mt-2.5 text-[14.5px] font-semibold leading-snug text-ink/85">{row.v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
