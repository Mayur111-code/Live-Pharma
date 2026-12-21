"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { api, Field, SpinCss } from "@/components/admin/AdminUI";

function ResetInner() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      return setErr("Password needs 10+ characters with upper case, lower case and a number.");
    }
    if (password !== confirm) return setErr("Passwords do not match.");
    setBusy(true);
    const res = await api("/api/admin/auth/reset", { body: { token, password } });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    setDone(true);
    setTimeout(() => router.replace("/admin/login"), 2200);
  };

  return (
    <div className="a-auth" style={{ alignItems: "center", justifyContent: "center" }}>
      <SpinCss />
      <div className="a-auth-card a-card a-card-pad" style={{ padding: 28 }}>
        {done ? (
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <CheckCircle2 size={34} style={{ color: "var(--a-ok)", margin: "0 auto 10px" }} />
            <h1 style={{ fontSize: 18, fontWeight: 750, margin: "0 0 4px" }}>Password changed</h1>
            <p className="a-hint" style={{ fontSize: 12.5 }}>All existing sessions were signed out. Taking you to sign in…</p>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: 19, fontWeight: 750, letterSpacing: "-0.02em", margin: "0 0 4px" }}>Set a new password</h1>
            <p className="lede" style={{ fontSize: 13, color: "var(--a-mut)", marginBottom: 18 }}>Choose a strong password for your admin account.</p>
            {!token ? (
              <div className="a-col">
                <div className="a-err-text">This reset link is missing its token. Request a new link from the sign-in screen.</div>
                <Link href="/admin/login" className="a-btn"><ArrowLeft size={14} />Back to sign in</Link>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
                <Field label="New password">
                  <input className="a-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" autoFocus />
                </Field>
                <Field label="Confirm new password">
                  <input className="a-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
                </Field>
                {err && <div className="a-err-text" role="alert">{err}</div>}
                <button className={`a-btn primary lg block ${busy ? "spin" : ""}`} type="submit" disabled={busy}>
                  {busy && <Loader2 size={14} className="a-spin" />} Save new password
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPage() {
  return (
    <Suspense fallback={<div className="a-auth" style={{ alignItems: "center", justifyContent: "center" }}><Loader2 size={18} className="a-spin" /></div>}>
      <ResetInner />
    </Suspense>
  );
}
