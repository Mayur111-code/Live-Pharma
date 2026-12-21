"use client";

import React, { useState } from "react";
import { Save, KeyRound, User, ShieldCheck } from "lucide-react";
import { api, Field, useToast, Badge, ROLE_LABEL } from "@/components/admin/AdminUI";
import { useShell } from "@/components/admin/AdminShell";

export default function ProfilePage() {
  const { user } = useShell();
  const { toast } = useToast();
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const [cur, setCur] = useState("");
  const [nw, setNw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [err, setErr] = useState("");

  const saveName = async () => {
    if (name.trim().length < 2) { toast("Name is required.", "err"); return; }
    setSavingName(true);
    const res = await api("/api/admin/auth/me", { method: "PATCH", body: { name: name.trim() } });
    setSavingName(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Profile updated. Refresh to see the new name in the sidebar.");
  };

  const savePw = async () => {
    setErr("");
    if (nw.length < 10 || !/[a-z]/.test(nw) || !/[A-Z]/.test(nw) || !/\d/.test(nw)) { setErr("New password needs 10+ characters with upper, lower and a number."); return; }
    if (nw !== confirm) { setErr("New passwords do not match."); return; }
    setSavingPw(true);
    const res = await api("/api/admin/auth/me", { method: "PATCH", body: { currentPassword: cur, newPassword: nw } });
    setSavingPw(false);
    if (!res.ok) { setErr(res.error); return; }
    toast("Password changed.");
    setCur(""); setNw(""); setConfirm("");
  };

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">My profile</h1>
          <div className="a-sub">Your account details and password.</div>
        </div>
        <Badge tone="navy">{ROLE_LABEL[user.role] || user.role}</Badge>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start", maxWidth: 900 }} className="a-prof-grid">
        <div className="a-card">
          <div className="a-card-head"><h3><User size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Account</h3></div>
          <div className="a-card-pad a-col" style={{ gap: 13 }}>
            <Field label="Display name"><input className="a-input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Email"><input className="a-input" value={user.email} disabled /></Field>
            <div className="a-row"><button className={`a-btn teal ${savingName ? "spin" : ""}`} disabled={savingName} onClick={() => void saveName()}><Save size={14} /> Save profile</button></div>
            <p className="a-hint">Email changes and role changes are handled by a Super Admin in Admin Users.</p>
          </div>
        </div>
        <div className="a-card">
          <div className="a-card-head"><h3><KeyRound size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Change password</h3></div>
          <div className="a-card-pad a-col" style={{ gap: 13 }}>
            {err && <div className="a-err-text">{err}</div>}
            <Field label="Current password"><input className="a-input" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></Field>
            <Field label="New password" hint="10+ characters, upper and lower case, at least one number."><input className="a-input" type="password" value={nw} onChange={(e) => setNw(e.target.value)} autoComplete="new-password" /></Field>
            <Field label="Confirm new password"><input className="a-input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></Field>
            <div className="a-row"><button className={`a-btn teal ${savingPw ? "spin" : ""}`} disabled={savingPw || !cur || !nw} onClick={() => void savePw()}><ShieldCheck size={14} /> Change password</button></div>
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 820px) { .a-prof-grid { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
