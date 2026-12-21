"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import type { Product, ProductCategory } from "@/lib/types";

const ease = [0.16, 1, 0.3, 1] as const;
type Status = "idle" | "submitting" | "success" | "error";

type Values = {
  name: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  productName: string;
  quantity: string;
  grade: string;
  message: string;
};

const empty: Values = { name: "", company: "", email: "", phone: "", country: "", productName: "", quantity: "", grade: "", message: "" };

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/**
 * Product enquiry form — a lighter, product-specific question ("is this grade available?",
 * "can you share documentation?") that lands in the Product Enquiries pipeline rather than
 * the formal quote desk.
 */
export default function ProductEnquiryForm({ category, products }: { category: ProductCategory; products: Product[] }) {
  const params = useSearchParams();
  const [values, setValues] = useState<Values>(() => ({ ...empty, productName: params.get("product") || "" }));
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [delivered, setDelivered] = useState(false);
  const honeyRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = values.productName.trim().toLowerCase();
    if (q.length < 2) return [];
    return products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6);
  }, [values.productName, products]);

  const set = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof Values, string>> = {};
    if (values.name.trim().length < 2) e.name = "Please tell us your name.";
    if (!emailOk(values.email)) e.email = "Enter a valid email address.";
    if (values.productName.trim().length < 2) e.productName = "Which product is this about?";
    if (values.message.trim().length < 10) e.message = "Add a little detail so we can respond properly.";
    if (values.phone && values.phone.trim().length > 0 && values.phone.replace(/[^\d]/g, "").length < 6) e.phone = "That phone number looks too short.";
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`pe-${first}`)?.focus();
      return false;
    }
    return true;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    setServerMessage("");
    try {
      const matched = products.find((p) => p.name.toLowerCase() === values.productName.trim().toLowerCase());
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "enquiry",
          ...values,
          productId: matched?.id ?? "",
          category: category.slug,
          sourcePage: `${window.location.pathname}${window.location.search}`,
          website: honeyRef.current?.value ?? "",
        }),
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

  const inputCls = (bad?: string) => `field-input${bad ? " !border-[#E07A72]" : ""}`;

  if (status === "success") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease } }} className="border border-teal-bright/30 bg-teal-ink/20 p-8 lg:p-10" role="status">
        <CheckCircle2 className="h-8 w-8 text-teal-bright" strokeWidth={1.5} />
        <h3 className="mt-4 font-display text-[1.9rem] leading-tight">Enquiry noted, {values.name.split(" ")[0]}.</h3>
        <p className="body-copy mt-3 max-w-[520px] text-ivory/70">
          Your question about <span className="text-ivory">{values.productName}</span> is with our desk. We respond to every genuine product enquiry — usually within one working day.
        </p>
        {!delivered && (
          <p className="mt-4 max-w-[520px] border-l-2 border-teal-bright/50 pl-4 text-[12.5px] leading-relaxed text-ivory/60">
            Email delivery is not configured on this deployment, so your enquiry was recorded on our server and appears in the admin pipeline.
          </p>
        )}
        <button
          type="button"
          onClick={() => { setValues({ ...empty, productName: values.productName }); setStatus("idle"); }}
          className="mt-6 rounded-full border border-ivory/25 px-6 py-3 text-[12px] font-bold uppercase tracking-label text-ivory/85 transition-colors hover:border-teal-bright hover:text-teal-bright"
        >
          Ask about another product
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      <div className="absolute -left-[9999px] top-0" aria-hidden="true">
        <label htmlFor="pe-website">Website</label>
        <input ref={honeyRef} id="pe-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        <div>
          <label htmlFor="pe-productName" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">
            Product <span className="text-teal-bright">*</span>
          </label>
          <input id="pe-productName" className={inputCls(errors.productName)} value={values.productName} onChange={(e) => set("productName", e.target.value)} placeholder={`e.g. a ${category.display} name`} autoComplete="off" list="pe-product-list" aria-invalid={!!errors.productName} />
          <datalist id="pe-product-list">
            {products.slice(0, 300).map((p) => <option key={p.id} value={p.name} />)}
          </datalist>
          {suggestions.length > 0 && values.productName.length >= 2 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button key={s.id} type="button" onClick={() => set("productName", s.name)} className="rounded-full border border-ivory/20 px-3 py-1 text-[11.5px] font-semibold text-ivory/75 transition-colors hover:border-teal-bright hover:text-teal-bright">{s.name}</button>
              ))}
            </div>
          )}
          {errors.productName && <p className="mt-1.5 text-[12px] font-semibold text-[#E8928B]">{errors.productName}</p>}
        </div>
        <div>
          <label htmlFor="pe-grade" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Grade / pharmacopoeia <span className="font-medium normal-case tracking-normal text-ivory/40">optional</span></label>
          <input id="pe-grade" className={inputCls()} value={values.grade} onChange={(e) => set("grade", e.target.value)} placeholder="e.g. IP, BP, USP, EP" />
        </div>

        <div>
          <label htmlFor="pe-name" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Full name <span className="text-teal-bright">*</span></label>
          <input id="pe-name" className={inputCls(errors.name)} value={values.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1.5 text-[12px] font-semibold text-[#E8928B]">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="pe-company" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Company <span className="font-medium normal-case tracking-normal text-ivory/40">optional</span></label>
          <input id="pe-company" className={inputCls()} value={values.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" placeholder="Company name" />
        </div>

        <div>
          <label htmlFor="pe-email" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Email <span className="text-teal-bright">*</span></label>
          <input id="pe-email" type="email" className={inputCls(errors.email)} value={values.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="name@company.com" aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1.5 text-[12px] font-semibold text-[#E8928B]">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="pe-phone" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Phone <span className="font-medium normal-case tracking-normal text-ivory/40">optional</span></label>
          <input id="pe-phone" type="tel" className={inputCls(errors.phone)} value={values.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="+91 …" aria-invalid={!!errors.phone} />
          {errors.phone && <p className="mt-1.5 text-[12px] font-semibold text-[#E8928B]">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="pe-country" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Country <span className="font-medium normal-case tracking-normal text-ivory/40">optional</span></label>
          <input id="pe-country" className={inputCls()} value={values.country} onChange={(e) => set("country", e.target.value)} autoComplete="country-name" placeholder="e.g. India" />
        </div>
        <div>
          <label htmlFor="pe-quantity" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Quantity <span className="font-medium normal-case tracking-normal text-ivory/40">optional</span></label>
          <input id="pe-quantity" className={inputCls()} value={values.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="e.g. 250 kg" />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="pe-message" className="mb-2 block text-[11.5px] font-bold uppercase tracking-label text-ivory/70">Your question <span className="text-teal-bright">*</span></label>
          <textarea id="pe-message" rows={4} className={`${inputCls(errors.message)} !h-auto py-3`} value={values.message} onChange={(e) => set("message", e.target.value)} placeholder="e.g. Is this grade available for export, and can you share typical documentation?" aria-invalid={!!errors.message} />
          {errors.message && <p className="mt-1.5 text-[12px] font-semibold text-[#E8928B]">{errors.message}</p>}
        </div>
      </div>

      {status === "error" && (
        <p role="alert" className="border-l-2 border-[#E07A72] pl-4 text-[13px] font-semibold text-[#F0B4AE]">{serverMessage}</p>
      )}

      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={status === "submitting"} className="btn btn-teal disabled:cursor-not-allowed disabled:opacity-70">
          <span className="btn-label">{status === "submitting" ? "Sending…" : "Send product enquiry"}</span>
          <span className="btn-label-ghost" aria-hidden="true">{status === "submitting" ? "Sending…" : "Send product enquiry"}</span>
          <span className="btn-arrow">
            {status === "submitting" ? <Loader2 className="h-[17px] w-[17px] animate-spin" /> : <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />}
            {status === "submitting" ? <Loader2 className="h-[17px] w-[17px] animate-spin" /> : <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2} />}
          </span>
        </button>
        <p className="max-w-[300px] text-[12px] leading-relaxed text-ivory/50">
          For a formal quotation with commercial terms, use the <a href="/request-a-quote" className="link-line text-ivory/80">quote desk</a> instead.
        </p>
      </div>
    </form>
  );
}
