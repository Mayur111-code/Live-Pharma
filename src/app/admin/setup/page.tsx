"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { api, Field, SpinCss } from "@/components/admin/AdminUI";

function passwordChecks(pw: string) {
  return [
    { ok: pw.length >= 10, label: "At least 10 characters" },
    { ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw), label: "Upper and lower case letters" },
    { ok: /\d/.test(pw), label: "At least one number" },
  ];
}

/** First-run only: creates the single Super Admin. Permanently disabled once a user exists. */
export default function SetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await api<{ userCount: number }>("/api/admin/auth/state");
      if (res.ok && res.userCount === 0) setAllowed(true);
      else router.replace("/admin/login");
      setChecking(false);
    })();
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2) return setErr("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErr("Enter a valid email address.");
    if (passwordChecks(password).some((c) => !c.ok)) return setErr("Password does not meet the requirements below.");
    if (password !== confirm) return setErr("Passwords do not match.");
    setBusy(true);
    const res = await api("/api/admin/auth/setup", { body: { name: name.trim(), email: email.trim(), password } });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    router.replace("/admin");
    router.refresh();
  };

  return (
    <div className="a-auth" style={{ alignItems: "center", justifyContent: "center" }}>
      <SpinCss />
      <div className="a-auth-card a-card a-card-pad" style={{ padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
          <span style={{ width: 32, height: 32, borderRadius: 8, background: "var(--a-navy)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><ShieldCheck size={17} /></span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--a-faint)" }}>First-run setup</div>
            <div style={{ fontWeight: 750, fontSize: 16, letterSpacing: "-0.01em" }}>Create the Super Admin</div>
          </div>
        </div>
        {checking ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--a-mut)", fontSize: 13 }}><Loader2 size={15} className="a-spin" /> Checking setup state…</div>
        ) : allowed ? (
          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <p className="a-hint" style={{ fontSize: 12.5 }}>
              This screen works only while no admin accounts exist. Once created, it disables itself permanently and the console is reachable through sign-in only.
            </p>
            <Field label="Full name">
              <input className="a-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Priya Sharma" autoFocus />
            </Field>
            <Field label="Email address">
              <input className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="name@livepharma.in" />
            </Field>
            <Field label="Password">
              <input className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            </Field>
            <Field label="Confirm password">
              <input className="a-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
            </Field>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {passwordChecks(password).map((c) => (
                <div key={c.label} style={{ fontSize: 11.5, color: c.ok ? "var(--a-ok)" : "var(--a-faint)", fontWeight: 600 }}>{c.ok ? "✓" : "·"} {c.label}</div>
              ))}
            </div>
            {err && <div className="a-err-text" role="alert">{err}</div>}
            <button className={`a-btn primary lg block ${busy ? "spin" : ""}`} type="submit" disabled={busy}>
              {busy && <Loader2 size={14} className="a-spin" />} Create Super Admin & enter console
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
