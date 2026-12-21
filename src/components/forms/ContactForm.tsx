"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { Field } from "@/components/forms/FormField";
import { validateContact, type ContactFormValues, type Errors } from "@/lib/forms";

const empty: ContactFormValues = { name: "", email: "", phone: "", subject: "", message: "" };
const ease = [0.16, 1, 0.3, 1] as const;
type Status = "idle" | "submitting" | "success" | "error";

export default function ContactForm({ email }: { email: string }) {
  const [values, setValues] = useState<ContactFormValues>(empty);
  const [errors, setErrors] = useState<Errors<ContactFormValues>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [delivered, setDelivered] = useState(false);
  const [serverMessage, setServerMessage] = useState("");
  const honeyRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);

  const set = <K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (touched && errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onBlurField = (key: keyof ContactFormValues) => {
    setTouched(true);
    const e = validateContact({ ...values, [key]: values[key] });
    setErrors((p) => ({ ...p, [key]: e[key] }));
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched(true);
    const e = validateContact(values);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      const first = Object.keys(e)[0];
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact", ...values, sourcePage: window.location.pathname, website: honeyRef.current?.value ?? "" }),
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
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease } }}
        className="border border-teal-bright/30 bg-teal-ink/20 p-8 lg:p-10"
        role="status"
      >
        <CheckCircle2 className="h-9 w-9 text-teal-bright" strokeWidth={1.5} />
        <h3 className="mt-5 font-display text-[2rem] leading-tight">Message received, {values.name.split(" ")[0]}.</h3>
        <p className="body-copy mt-3 max-w-[500px] text-ivory/70">
          Thank you for writing to LIVE PHARMA. We reply to every genuine enquiry — usually within one working day.
        </p>
        {!delivered && (
          <p className="mt-4 max-w-[520px] border-l-2 border-teal-bright/50 pl-4 text-[12.5px] leading-relaxed text-ivory/60">
            The email delivery service is not yet configured on this deployment, so your message was logged on our server instead.
            For immediate attention, write to <a className="link-line text-ivory" href={`mailto:${email}`}>{email}</a>.
          </p>
        )}
        <button
          onClick={() => {
            setValues(empty);
            setErrors({});
            setTouched(false);
            setStatus("idle");
          }}
          className="mt-7 rounded-full border border-ivory/25 px-6 py-3 text-[12px] font-bold uppercase tracking-label text-ivory/85 transition-colors hover:border-teal-bright hover:text-teal-bright"
        >
          Write another message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <div className="absolute -left-[9999px] top-0" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input ref={honeyRef} id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-7 md:grid-cols-2">
        <Field id="c-name" label="Full name" required error={errors.name}>
          <input
            id="c-name"
            className="field-input"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            onBlur={() => onBlurField("name")}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            placeholder="Your name"
          />
        </Field>
        <Field id="c-email" label="Email" required error={errors.email}>
          <input
            id="c-email"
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
        <Field id="c-phone" label="Phone" error={errors.phone} hint="Optional">
          <input
            id="c-phone"
            type="tel"
            className="field-input"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            autoComplete="tel"
            placeholder="+91 …"
          />
        </Field>
        <Field id="c-subject" label="Subject" required error={errors.subject}>
          <input
            id="c-subject"
            className="field-input"
            value={values.subject}
            onChange={(e) => set("subject", e.target.value)}
            onBlur={() => onBlurField("subject")}
            aria-invalid={Boolean(errors.subject)}
            placeholder="What is this about?"
          />
        </Field>
        <Field id="c-message" label="Message" required error={errors.message} className="md:col-span-2">
          <textarea
            id="c-message"
            className="field-input"
            rows={5}
            value={values.message}
            onChange={(e) => set("message", e.target.value)}
            onBlur={() => onBlurField("message")}
            aria-invalid={Boolean(errors.message)}
            placeholder="Tell us about your requirement or question."
          />
        </Field>
      </div>

      <div className="flex flex-col gap-5 border-t border-ivory/[0.1] pt-8 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[400px] text-[12.5px] leading-relaxed text-silver">
          We use your details only to respond to this message.
        </p>
        <div className="flex items-center gap-4">
          <AnimatePresence>
            {status === "error" && (
              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="max-w-[260px] text-right text-[12.5px] font-semibold text-[#E2685A]">
                {serverMessage}
              </motion.p>
            )}
          </AnimatePresence>
          <button type="submit" disabled={status === "submitting"} className="btn btn-teal !h-[58px] !px-8 disabled:cursor-wait disabled:opacity-70">
            {status === "submitting" ? (
              <span className="btn-label inline-flex items-center gap-2.5">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                Sending…
              </span>
            ) : (
              <>
                <span className="btn-label">Send Message</span>
                <span className="btn-label-ghost" aria-hidden="true">Send Message</span>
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
