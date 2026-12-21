import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import { SectionMeta } from "@/components/shared/SectionMeta";
import { contactSettings, getContent, pageMeta } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const m = await pageMeta("/contact", { title: "Contact", description: "Reach the LIVE PHARMA enquiry desk — for general questions, partnership conversations or supplier introductions." });
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: m.canonical || "/contact" },
    openGraph: m.openGraph,
    robots: m.robots,
  };
}

export default async function ContactPage() {
  const site = { contact: await contactSettings() };
  const content = await getContent("contactPageContent");
  const hero = content.hero;
  return (
    <>
      <PageHero
        index={hero.index || "06"}
        label={hero.label || "Contact"}
        title={hero.title || "Talk to the"}
        italic={hero.italic || "enquiry desk."}
        lead={hero.lead}
        image={hero.image}
        crumbs={[{ label: "Contact" }]}
      />

      <section className="bg-ink-950 text-ivory">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-14 py-20 lg:gap-x-14 lg:py-28">
          {/* details */}
          <div className="col-span-12 lg:col-span-4">
            <SectionMeta index="01" label="Direct lines" />
            <ul className="mt-10 space-y-8">
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/15 text-teal-bright">
                  <Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="eyebrow text-silver/70">Enquiries</p>
                  <a href={`mailto:${site.contact.email}`} className="link-line mt-1.5 text-[16px] font-semibold text-ivory">{site.contact.email}</a>
                  <p className="mt-1 text-[12.5px] text-silver">General questions & introductions</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/15 text-teal-bright">
                  <Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="eyebrow text-silver/70">Sales</p>
                  <a href={`mailto:${site.contact.salesEmail}`} className="link-line mt-1.5 text-[16px] font-semibold text-ivory">{site.contact.salesEmail}</a>
                  <p className="mt-1 text-[12.5px] text-silver">Quotations & commercial terms</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/15 text-teal-bright">
                  <Phone className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="eyebrow text-silver/70">Telephone</p>
                  <a href={site.contact.phoneHref} className="mt-1.5 block text-[16px] font-semibold text-ivory transition-colors hover:text-teal-bright">{site.contact.phoneDisplay}</a>
                  <p className="mt-1 text-[12.5px] text-silver">WhatsApp on the same number</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/15 text-teal-bright">
                  <MapPin className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="eyebrow text-silver/70">Office</p>
                  <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-ivory/85">
                    {site.contact.addressLines.map((l) => (
                      <span key={l} className="block">{l}</span>
                    ))}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/15 text-teal-bright">
                  <Clock className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="eyebrow text-silver/70">Hours</p>
                  <p className="mt-1.5 text-[15px] font-semibold text-ivory/85">{site.contact.hours}</p>
                </div>
              </li>
            </ul>

            <div className="mt-12 border border-teal-bright/25 bg-teal-ink/15 p-6">
              <p className="eyebrow text-teal-bright">Have a product requirement?</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ivory/70">
                The structured quote form captures your specification in one pass — it is the fastest route to a considered response.
              </p>
              <Link href="/request-a-quote" className="link-line mt-4 inline-flex text-[12px] font-bold uppercase tracking-label text-teal-bright">
                Request a Quote →
              </Link>
            </div>
          </div>

          {/* form */}
          <div className="col-span-12 lg:col-span-8">
            <SectionMeta index="02" label={content.formEyebrow || "Write to us"} />
            <h2 className="mt-5 font-display text-[clamp(2rem,3.2vw,3.2rem)] leading-[1.02]">
              Send a message — <span className="italic text-teal-bright">we read every one.</span>
            </h2>
            <div className="mt-10">
              <ContactForm email={site.contact.email} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
