import { LogoMark } from "@/components/shared/Logo";

const items = ["APIs", "Intermediates", "Excipients", "Finished Formulations"];

/**
 * Editorial marquee ribbon between sections.
 * Pure CSS animation (compositor-friendly), duplicated content for a seamless loop.
 */
export default function MarqueeBand() {
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className="whitespace-nowrap px-8 font-display text-[clamp(2.2rem,4.6vw,4.4rem)] italic leading-none tracking-[-0.02em]">
            {t}
          </span>
          <LogoMark className="h-[26px] shrink-0 opacity-70" />
        </span>
      ))}
      <span className="whitespace-nowrap px-8 font-sans text-[clamp(2rem,4.2vw,4rem)] font-extrabold uppercase leading-none tracking-[-0.03em]">
        One supply chain
      </span>
      <span className="px-4 text-[clamp(2.4rem,5vw,5rem)] leading-none text-teal-bright">·</span>
    </div>
  );

  return (
    <section aria-hidden="true" className="relative overflow-hidden border-y border-ivory/[0.08] bg-ink-950 py-7 text-ivory lg:py-9">
      <div className="marquee-track" style={{ ["--marquee-duration" as string]: "42s" }}>
        {row}
        {row}
      </div>
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink-950 to-transparent" />
    </section>
  );
}
