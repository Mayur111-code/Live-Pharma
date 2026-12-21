import PageHero from "@/components/shared/PageHero";
import { SectionMeta } from "@/components/shared/SectionMeta";

export type LegalSection = { heading: string; body: string[] };

export default function LegalPage({
  index,
  label,
  title,
  italic,
  updated,
  sections,
}: {
  index: string;
  label: string;
  title: string;
  italic?: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero index={index} label={label} title={title} italic={italic} crumbs={[{ label }]} />
      <section className="bg-ivory text-ink">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-10 py-20 lg:gap-x-10 lg:py-28">
          <div className="col-span-12 lg:col-span-8 lg:col-start-3">
            <SectionMeta index={index} label={`Last updated — ${updated}`} tone="light" />
            <div className="mt-10 space-y-12">
              {sections.map((s, i) => (
                <div key={s.heading} className="grid grid-cols-[48px_1fr] gap-x-4 border-t border-ink/15 pt-7 lg:grid-cols-[70px_1fr]">
                  <span className="tnum pt-1.5 text-[11px] font-bold tracking-label text-teal-deep">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h2 className="font-display text-[clamp(1.5rem,2.1vw,2rem)] leading-tight">{s.heading}</h2>
                    {s.body.map((p) => (
                      <p key={p} className="mt-3 max-w-[680px] text-[15px] leading-[1.75] text-ink/68">{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
