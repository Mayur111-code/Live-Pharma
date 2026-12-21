import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[1100px] -translate-x-1/2 -translate-y-1/2"
        style={{ background: "radial-gradient(ellipse at center, rgba(15,166,160,0.16) 0%, transparent 65%)" }}
      />
      <div className="wrap relative grid grid-cols-12 gap-6 pt-[var(--header-h)]">
        <div className="col-span-12 lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-teal-bright">
            <span className="h-px w-10 bg-teal-bright" /> Error 404 · Page not found
          </p>
          <h1 className="d-hero mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.04em" }}>
            404
          </h1>
          <p className="lead mt-4 max-w-[480px] text-ivory/65">
            This page isn&apos;t in our portfolio. The molecule you&apos;re looking for may have moved — or never existed.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link href="/" className="btn btn-primary">
              <span className="btn-label">Back to home</span>
              <span className="btn-label-ghost" aria-hidden="true">Back to home</span>
              <span className="btn-arrow">
                <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
            </Link>
            <Link href="/products" className="btn btn-ghost !text-ivory">
              <span className="btn-label">Search products</span>
              <span className="btn-label-ghost" aria-hidden="true">Search products</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
