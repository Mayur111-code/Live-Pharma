export default function MaintenanceScreen({ title, body, siteName, contactEmail }: { title?: string; body?: string; siteName: string; contactEmail: string }) {
  return (
    <main className="fixed inset-0 z-[999] flex items-center justify-center bg-ink px-6 text-ivory">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-teal-bright">{siteName}</p>
        <h1 className="mt-5 font-sans text-[clamp(1.9rem,4vw,3rem)] font-extrabold uppercase leading-[1.04] tracking-[-0.02em]">
          {title || "We’ll be back shortly"}
        </h1>
        <p className="mx-auto mt-5 max-w-[460px] text-[15px] leading-relaxed text-ivory/65">
          {body || "The website is undergoing scheduled maintenance. For urgent enquiries, please email us directly."}
        </p>
        {contactEmail && (
          <p className="mt-6 text-[13px] text-silver">
            <a href={`mailto:${contactEmail}`} className="link-line font-semibold text-ivory">{contactEmail}</a>
          </p>
        )}
      </div>
    </main>
  );
}
