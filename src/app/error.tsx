"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-ivory">
      <div className="wrap relative grid grid-cols-12 gap-6 pt-[var(--header-h)]">
        <div className="col-span-12 lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-teal-bright">
            <span className="h-px w-10 bg-teal-bright" /> Something went wrong
          </p>
          <h1 className="d-1 mt-6 font-sans font-extrabold uppercase" style={{ letterSpacing: "-0.035em" }}>
            An unexpected
            <br />
            <span className="font-display !font-normal normal-case italic tracking-[-0.02em] text-teal-bright">interruption.</span>
          </h1>
          <p className="lead mt-6 max-w-[480px] text-ivory/65">
            This section failed to load. It is on us, not on you — try again, or head back to familiar ground.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <button onClick={() => reset()} className="btn btn-teal">
              <span className="btn-label inline-flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4" strokeWidth={2} /> Try again
              </span>
            </button>
            <Link href="/" className="btn btn-ghost !text-ivory">
              <span className="btn-label">Back to home</span>
              <span className="btn-label-ghost" aria-hidden="true">Back to home</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
