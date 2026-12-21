"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { Field } from "@/components/forms/FormField";
import type { Product, ProductCategory } from "@/lib/types";
import {
  buildCategoryOptions,
  documentationOptions,
  emptyQuote,
  incotermOptions,
  validateQuote,
  type Errors,
  type QuoteFormValues,
} from "@/lib/forms";

const ease = [0.16, 1, 0.3, 1] as const;

type Status = "idle" | "submitting" | "success" | "error";

export default function QuoteForm({
  categories,
  products,
  salesEmail,
}: {
  categories: ProductCategory[];
  products: Product[];
  salesEmail: string;
}) {
  const categoryOptions = buildCategoryOptions(categories);
  const params = useSearchParams();
  const [values, setValues] = useState<QuoteFormValues>(emptyQuote);
  const [errors, setErrors] = useState<Errors<QuoteFormValues>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [delivered, setDelivered] = useState(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);

  /* Prefill from query params (?product=…&category=…) — read after mount to avoid hydration issues */
  useEffect(() => {
    const product = params.get("product");
    const category = params.get("category");
    if (!product && !category) return;
    setValues((v) => ({
      ...v,
      product: product ?? v.product,
      category: categories.some((c) => c.slug === category) ? (category as string) : v.category,
    }));
  }, [params]);

  const set = <K extends keyof QuoteFormValues>(key: K, value: QuoteFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (touched && errors[key]) {
      setErrors((e) => ({ ...e, [key]: undefined }));
    }
  };

  const suggestions = useMemo(() => {
    const q = values.product.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter((p) => (values.category && values.category !== "not-sure" ? p.category === values.category : true))
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [values.product, values.category]);

  const onBlurField = (key: keyof QuoteFormValues) => {
    setTouched(true);
    const e = validateQuote({ ...values, [key]: values[key] });
    setErrors((prev) => ({ ...prev, [key]: e[key] }));
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched(true);
    const e = validateQuote(values);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setStatus("idle");
      const first = Object.keys(e)[0];
      document.getElementById(`q-${first}`)?.focus();
      return;
    }
    setStatus("submitting");
    setServerMessage("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "quote", ...values, sourcePage: window.location.pathname + window.location.search, website: honeypotRef.current?.value ?? "" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setDelivered(Boolean(data.delivered));
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setServerMessage(err instanceof Error ? err.message : "Something went wrong. Please try again or email us directly.");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease } }}
        className="relative border border-teal-bright/30 bg-teal-ink/20 p-8 lg:p-12"
        role="status"
      >
        <CheckCircle2 className="h-10 w-10 text-teal-bright" strokeWidth={1.5} />
        <h3 className="d-3 mt-5 font-display">Your requirement is in our hands.</h3>
        <p className="body-copy mt-4 max-w-[560px] text-ivory/70">
          Thank you, {values.name.split(" ")[0]}. We have recorded your enquiry for <span className="font-semibold text-ivory">{values.product}</span>.
          Our team reviews every specification personally — expect a considered response with next steps.
        </p>
        {!delivered && (
          <p className="mt-4 max-w-[560px] border-l-2 border-teal-bright/50 pl-4 text-[13px] leading-relaxed text-ivory/60">
            Note: the email delivery service is not yet configured on this deployment, so your enquiry was logged on our server instead.
            For immediate attention, write to <a className="link-line text-ivory" href={`mailto:${salesEmail}`}>{salesEmail}</a>.
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => {
              setValues(emptyQuote);
              setErrors({});
              setTouched(false);
              setStatus("idle");
            }}
            className="rounded-full border border-ivory/25 px-6 py-3 text-[12px] font-bold uppercase tracking-label text-ivory/85 transition-colors hover:border-teal-bright hover:text-teal-bright"
          >
            Submit another enquiry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      {/* honeypot */}
      <div className="absolute -left-[9999px] top-0" aria-hidden="true">
        <label htmlFor="q-website">Website</label>
        <input ref={honeypotRef} id="q-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {/* 01 — who */}
      <fieldset className="border-0 p-0">
        <legend className="mb-6 flex w-full items-center gap-4">
          <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">01</span>
          <span className="h-px w-8 bg-ivory/25" />
          <span className="eyebrow text-ivory/75">About you</span>
        </legend>
        <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2">
          <Field id="q-name" label="Full name" required error={errors.name}>
            <input
              id="q-name"
              className="field-input"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => onBlurField("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "q-name-error" : undefined}
              autoComplete="name"
              placeholder="Your name"
            />
          </Field>
          <Field id="q-company" label="Company" required error={errors.company}>
            <input
              id="q-company"
              className="field-input"
              value={values.company}
              onChange={(e) => set("company", e.target.value)}
              onBlur={() => onBlurField("company")}
              aria-invalid={Boolean(errors.company)}
              autoComplete="organization"
              placeholder="Company or trading name"
            />
          </Field>
          <Field id="q-email" label="Work email" required error={errors.email}>
            <input
              id="q-email"
              type="email"
              className="field-input"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={() => onBlurField("email")}
              aria-invalid={Boolean(errors.email)}
              autoComplete="email"
              placeholder="name@company.com"
            />
          </Field>
          <Field id="q-phone" label="Phone / WhatsApp" error={errors.phone} hint="Optional">
            <input
              id="q-phone"
              type="tel"
              className="field-input"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              autoComplete="tel"
              placeholder="+91 …"
            />
          </Field>
          <Field id="q-country" label="Country" error={errors.country} hint="Optional" className="md:col-span-2">
            <input
              id="q-country"
              className="field-input"
              value={values.country}
              onChange={(e) => set("country", e.target.value)}
              autoComplete="country-name"
              placeholder="Where is your company based?"
            />
          </Field>
        </div>
      </fieldset>

      {/* 02 — requirement */}
      <fieldset className="border-0 p-0">
        <legend className="mb-6 flex w-full items-center gap-4">
          <span className="tnum text-[11px] font-bold tracking-label text-teal-bright">02</span>
          <span className="h-px w-8 bg-ivory/25" />
          <span className="eyebrow text-ivory/75">The requirement</span>
          <span className="ml-auto hidden text-[11px] text-silver/70 sm:block">Standard · grade · pack details can go in the notes</span>
        </legend>

        <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2">
          <Field id="q-category" label="Product category" required error={errors.category}>
            <select
              id="q-category"
              className="field-input"
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
              onBlur={() => onBlurField("category")}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="" disabled>
                Select a category…
              </option>
              {categoryOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <Field id="q-product" label="Product / molecule" required error={errors.product} hint="Type to search the library">
            <div className="relative">
              <input
                id="q-product"
                className="field-input"
                value={values.product}
                onChange={(e) => set("product", e.target.value)}
                onBlur={() => setTimeout(() => onBlurField("product"), 120)}
                aria-invalid={Boolean(errors.product)}
                aria-autocomplete="list"
                aria-controls="q-product-suggestions"
                placeholder="e.g. Paracetamol IP, Povidone K30…"
                autoComplete="off"
              />
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.ul
                    id="q-product-suggestions"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease } }}
                    exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
                    className="absolute left-0 right-0 top-full z-30 mt-1 border border-ivory/15 bg-ink-850 shadow-2xl"
                    role="listbox"
                  >
                    {suggestions.map((s) => (
                      <li key={s.id} role="option" aria-selected="false">
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            set("product", s.name);
                            if (!values.category && values.category !== "not-sure") set("category", s.category);
                            setErrors((prev) => ({ ...prev, product: undefined }));
                          }}
                          className="flex w-full items-baseline justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-ivory/[0.06]"
                        >
                          <span className="text-[14px] font-semibold text-ivory">{s.name}</span>
                          <span className="text-[11px] uppercase tracking-wider text-silver">{s.category.replace("-", " ")}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </Field>

          <Field id="q-quantity" label="Quantity" required error={errors.quantity} hint="Approximate is fine">
            <input
              id="q-quantity"
              className="field-input"
              value={values.quantity}
              onChange={(e) => set("quantity", e.target.value)}
              onBlur={() => onBlurField("quantity")}
              aria-invalid={Boolean(errors.quantity)}
              placeholder="e.g. 500 kg trial · 5 MT annual"
            />
          </Field>

          <Field id="q-destination" label="Destination" required error={errors.destination}>
            <input
              id="q-destination"
              className="field-input"
              value={values.destination}
              onChange={(e) => set("destination", e.target.value)}
              onBlur={() => onBlurField("destination")}
              aria-invalid={Boolean(errors.destination)}
              placeholder="Country or port of delivery"
            />
          </Field>

          <Field id="q-incoterms" label="Preferred terms" hint="Optional">
            <select id="q-incoterms" className="field-input" value={values.incoterms} onChange={(e) => set("incoterms", e.target.value)}>
              <option value="">No preference</option>
              {incotermOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>

          <Field id="q-doc" label="Documentation needed" hint="Optional">
            <select id="q-doc" className="field-input" value={values.documentation} onChange={(e) => set("documentation", e.target.value)}>
              <option value="">No preference</option>
              {documentationOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>

          <Field id="q-message" label="Notes for the desk" hint="Pharmacopoeia, grade, pack, timeline…" className="md:col-span-2">
            <textarea
              id="q-message"
              className="field-input"
              rows={4}
              value={values.message}
              onChange={(e) => set("message", e.target.value)}
              placeholder="Tell us anything that would sharpen the quotation — impurities, packing, target market, deadlines."
            />
          </Field>
        </div>
      </fieldset>

      {/* submit */}
      <div className="flex flex-col gap-5 border-t border-ivory/[0.1] pt-8 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[420px] text-[12.5px] leading-relaxed text-silver">
          We use your details only to respond to this enquiry. Nothing is shared with third parties.
        </p>
        <div className="flex items-center gap-4">
          <AnimatePresence>
            {status === "error" && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="max-w-[280px] text-right text-[12.5px] font-semibold text-[#E2685A]"
              >
                {serverMessage}
              </motion.p>
            )}
          </AnimatePresence>
          <button type="submit" disabled={status === "submitting"} className="btn btn-teal !h-[60px] !px-9 disabled:cursor-wait disabled:opacity-70">
            {status === "submitting" ? (
              <>
                <span className="btn-label inline-flex items-center gap-2.5">
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                  Sending…
                </span>
              </>
            ) : (
              <>
                <span className="btn-label">Submit Enquiry</span>
                <span className="btn-label-ghost" aria-hidden="true">Submit Enquiry</span>
                <span className="btn-arrow">
                  <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                  <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
