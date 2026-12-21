"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { api, Field, SpinCss } from "@/components/admin/AdminUI";

function Brand({ side, children }: { side: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="a-auth">
      <div className="a-auth-brand">
        <div className="meta" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="#fff" fillOpacity="0.08" />
            <path d="M9 21V11h3.1v7.4H19V21H9Z" fill="#fff" />
            <circle cx="21.5" cy="12.2" r="2.6" fill="#2ec4bd" />
          </svg>
          Live Pharma · Admin Console
        </div>
        {side}
        <div className="meta">Developed by SSS GROW TECH</div>
      </div>
      <div className="a-auth-form">
        <div className="a-auth-card">{children}</div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot" | "checking">("login");
  const [forgotSent, setForgotSent] = useState<string | null>(null);

  // If no admin exists yet → send to first-run setup; if already signed in → dashboard
  useEffect(() => {
    let live = true;
    (async () => {
      const res = await api<{ userCount: number; signedIn: boolean }>("/api/admin/auth/state");
      if (!live || !res.ok) { setMode("login"); return; }
      if (res.userCount === 0) { router.replace("/admin/setup"); return; }
      if (res.signedIn) { router.replace("/admin"); return; }
      setMode("login");
    })();
    return () => { live = false; };
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email.trim() || !password) { setErr("Enter your email and password."); return; }
    setBusy(true);
    const res = await api("/api/admin/auth/login", { body: { email: email.trim(), password } });
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
    router.replace("/admin");
    router.refresh();
  };

  const sendForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email.trim()) { setErr("Enter the email for your account."); return; }
    setBusy(true);
    const res = await api<{ sent: boolean; devResetLink?: string }>("/api/admin/auth/forgot", { body: { email: email.trim() } });
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
    setForgotSent(res.devResetLink || "sent");
  };

  return (
    <Brand
      side={
        <div className="quote">
          “One console for the catalogue, the enquiries and the website — every number on this screen is a real record.”
        </div>
      }
    >
      <SpinCss />
      {mode === "checking" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--a-mut)" }}>
          <Loader2 size={15} style={{ animation: "a-rot 0.9s linear infinite" }} /> Checking session…
        </div>
      )}

      {mode !== "checking" && (
        <>
          <h1>{forgotSent ? "Check your email" : "Sign in"}</h1>
          <p className="lede">{forgotSent ? "If an account exists for that address, a reset link has been issued." : "Admin access for LIVE PHARMA — authorised staff only."}</p>

          {forgotSent ? (
            <div className="a-col" style={{ gap: 14 }}>
              {forgotSent !== "sent" && (
                <div className="a-card a-card-pad" style={{ background: "var(--a-warn-soft)", borderColor: "#efdcb8", fontSize: 12.5 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Development reset link</div>
                  <a href={forgotSent} style={{ color: "var(--a-accent-ink)", wordBreak: "break-all", fontWeight: 600, fontSize: 12 }}>{forgotSent}</a>
                </div>
              )}
              <p className="a-hint" style={{ fontSize: 12.5 }}>
                Reset links expire after 30 minutes and can be used once. Delivery is handled through the email webhook configured on the server.
              </p>
              <button className="a-btn" onClick={() => { setForgotSent(null); setErr(""); }}><ArrowLeft size={14} />Back to sign in</button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <Field label="Email address">
                <input className="a-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="name@livepharma.in" autoFocus />
              </Field>
              <Field label="Password">
                <input className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••••" />
              </Field>
              {err && <div className="a-err-text" role="alert">{err}</div>}
              <button className={`a-btn primary lg block ${busy ? "spin" : ""}`} type="submit" disabled={busy}>
                {busy && <Loader2 size={14} className="a-spin" />} Sign in to the console
              </button>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
                <button type="button" className="a-btn ghost sm" onClick={() => { if (!email) setErr("Enter your email above first — it will be used for the reset link."); else { setErr(""); setForgotSent(null); void (async () => { setBusy(true); const res = await api<{ sent: boolean; devResetLink?: string }>("/api/admin/auth/forgot", { body: { email: email.trim() } }); setBusy(false); if (res.ok) setForgotSent(res.devResetLink || "sent"); else setErr(res.error); })(); } }}>
                  <KeyRound size={12} /> Forgot password?
                </button>
                <a className="a-btn ghost sm" href="/" target="_blank" rel="noreferrer">View website</a>
              </div>
            </form>
          )}
        </>
      )}
    </Brand>
  );
}
