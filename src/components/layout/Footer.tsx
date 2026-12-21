import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/shared/Logo";

export type FooterProps = {
  site: { name: string; developerName: string };
  contact: {
    email: string;
    salesEmail: string;
    phoneDisplay: string;
    phoneHref: string;
    hours: string;
    addressLines: string[];
  };
  social: { linkedin?: string; twitter?: string; instagram?: string; facebook?: string };
  footerNav: { heading: string; links: { label: string; href: string }[] }[];
  legalNav: { label: string; href: string }[];
  footer: { tagline: string; copyrightNote: string };
};

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.83 0-2.1 1.43-2.1 2.9V21h-4V9Z" />
    </svg>
  );
}

export default function Footer({ site, contact, social, footerNav, legalNav, footer }: FooterProps) {
  const socialLinks = [
    social.linkedin && { label: "LinkedIn", href: social.linkedin, icon: <LinkedInIcon /> },
    social.twitter && { label: "X / Twitter", href: social.twitter, icon: <span className="text-[13px] font-bold leading-none">X</span> },
    social.instagram && { label: "Instagram", href: social.instagram, icon: <span className="text-[13px] font-bold leading-none">IG</span> },
    social.facebook && { label: "Facebook", href: social.facebook, icon: <span className="text-[13px] font-bold leading-none">FB</span> },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode }[];

  return (
    <footer className="relative overflow-hidden border-t border-ivory/[0.08] bg-ink-950 text-ivory">
      {/* top block */}
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12 pb-16 pt-16 lg:gap-x-10 lg:pb-20 lg:pt-20">
        {/* contact column */}
        <div className="col-span-12 lg:col-span-4">
          <div className="flex items-center gap-3">
            <LogoMark className="h-[22px]" />
            <span className="font-sans text-[15px] font-extrabold uppercase leading-none tracking-[0.26em]">{site.name}</span>
          </div>
          <p className="mt-6 max-w-[340px] font-display text-[1.7rem] italic leading-snug text-ivory/85">
            {footer.tagline || site.name}
          </p>
          <address className="mt-7 space-y-4 not-italic">
            <div>
              <p className="eyebrow text-silver/70">Enquiry desk</p>
              <a href={`mailto:${contact.email}`} className="link-line mt-2 text-[15px] font-semibold text-ivory">{contact.email}</a>
            </div>
            {contact.salesEmail && (
              <div>
                <p className="eyebrow text-silver/70">Sales</p>
                <a href={`mailto:${contact.salesEmail}`} className="link-line mt-2 text-[15px] font-semibold text-ivory">{contact.salesEmail}</a>
              </div>
            )}
            <div>
              <p className="eyebrow text-silver/70">Telephone</p>
              <a href={contact.phoneHref} className="mt-2 block text-[15px] font-semibold text-ivory/85 transition-colors hover:text-teal-bright">{contact.phoneDisplay}</a>
              <p className="mt-1 text-[12px] text-silver">{contact.hours}</p>
            </div>
            <div>
              <p className="eyebrow text-silver/70">Office</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ivory/70">
                {contact.addressLines.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </p>
            </div>
          </address>
          {socialLinks.length > 0 && (
            <div className="mt-7 flex items-center gap-3">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full border border-ivory/15 text-ivory/75 transition-colors hover:border-teal-bright hover:text-teal-bright"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* nav columns */}
        <div className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
          {footerNav.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <p className="eyebrow text-silver/70">{col.heading}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-ivory/70 transition-colors duration-300 hover:text-teal-bright">
                      {l.label}
                      <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-300 group-hover:opacity-100" strokeWidth={2} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* CTA square */}
        <div className="col-span-12 lg:col-span-1 lg:self-start lg:justify-self-end">
          <Link
            href="/request-a-quote"
            aria-label="Request a quote"
            className="group grid h-[92px] w-[92px] place-items-center rounded-full border border-teal-bright/50 text-teal-bright transition-all duration-500 ease-expo hover:bg-teal-bright hover:text-ink"
          >
            <span className="flex flex-col items-center gap-1">
              <ArrowUpRight className="h-5 w-5 transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.75} />
              <span className="text-center text-[9.5px] font-bold uppercase leading-tight tracking-[0.18em]">Quote<br />now</span>
            </span>
          </Link>
        </div>
      </div>

      {/* oversized wordmark */}
      <div className="relative select-none overflow-hidden border-t border-ivory/[0.07]" aria-hidden="true">
        <p
          className="flex items-center justify-center gap-[0.06em] whitespace-nowrap px-2 pt-5 font-sans font-extrabold uppercase leading-[0.82] tracking-[-0.03em] text-ivory/[0.92]"
          style={{ fontSize: "clamp(2.6rem, 11.2vw, 13rem)" }}
        >
          Live<span className="-translate-y-[0.06em] text-teal-bright">·</span>Pharma
        </p>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/90 to-transparent" />
      </div>

      {/* bottom bar */}
      <div className="wrap flex flex-col items-start justify-between gap-4 border-t border-ivory/[0.07] py-6 text-[12px] text-silver md:flex-row md:items-center">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.{footer.copyrightNote ? ` ${footer.copyrightNote}` : ""}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {legalNav.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-ivory">{l.label}</Link>
          ))}
          <span className="hidden h-3 w-px bg-ivory/20 sm:block" />
          <p className="text-silver/80">
            Developed by <span className="font-semibold text-ivory/75">{site.developerName}</span>
          </p>
        </div>
        <a
          href="#top"
          aria-label="Back to top"
          className="group inline-flex items-center gap-2 font-bold uppercase tracking-label text-ivory/70 transition-colors hover:text-teal-bright"
        >
          Back to top
          <span className="grid h-8 w-8 place-items-center rounded-full border border-ivory/20 transition-all duration-500 group-hover:border-teal-bright group-hover:bg-teal-bright group-hover:text-ink">
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </a>
      </div>
    </footer>
  );
}
