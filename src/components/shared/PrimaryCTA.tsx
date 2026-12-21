import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SplitText from "@/components/animations/SplitTextLines";
import { Reveal } from "@/components/animations/Reveal";
import { contactSettings } from "@/lib/cms/public";

/** Compact closing CTA reused across inner pages (server component — reads contact from the CMS). */
export default async function PrimaryCTA({
  eyebrow = "Start a conversation",
  title = "Let's Create Stronger *Pharmaceutical* Connections.",
  body = "Send the specification, the quantity and the destination — we will respond with a considered path forward.",
}: {
  eyebrow?: string;
  title?: string;
  body?: string;
}) {
  let email = "hello@livepharma.in";
  try {
    email = (await contactSettings()).email || email;
  } catch {
    /* fallback */
  }
  return (
    <section className="relative overflow-hidden border-t border-ivory/[0.08] bg-ink-950 text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[1200px] -translate-x-1/2 -translate-y-1/2"
        style={{ background: "radial-gradient(ellipse at center, rgba(15,166,160,0.16) 0%, transparent 62%)" }}
      />
      <div className="wrap relative flex flex-col items-center py-24 text-center lg:py-32">
        <Reveal y={22}>
          <p className="eyebrow inline-flex items-center gap-3 text-teal-bright">
            <span className="h-px w-8 bg-teal-bright/70" />
            {eyebrow}
            <span className="h-px w-8 bg-teal-bright/70" />
          </p>
        </Reveal>
        <h2 className="d-2 mt-7 max-w-[980px] font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.03em" }}>
          <SplitText as="span" text={title} onScroll className="block" />
        </h2>
        <Reveal className="mt-6 max-w-[520px]" delay={0.12}>
          <p className="body-copy text-ivory/65">{body}</p>
        </Reveal>
        <Reveal className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row" delay={0.2}>
          <Link href="/request-a-quote" className="btn btn-teal">
            <span className="btn-label">Request a Quote</span>
            <span className="btn-label-ghost" aria-hidden="true">Request a Quote</span>
            <span className="btn-arrow">
              <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
              <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
            </span>
          </Link>
          <Link href="/contact" className="btn btn-ghost !text-ivory">
            <span className="btn-label">Contact the desk</span>
            <span className="btn-label-ghost" aria-hidden="true">Contact the desk</span>
          </Link>
        </Reveal>
        <Reveal className="mt-10 text-[12px] text-silver" delay={0.28} y={16}>
          <p>
            Prefer email? <a href={`mailto:${email}`} className="link-line font-semibold text-ivory">{email}</a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
