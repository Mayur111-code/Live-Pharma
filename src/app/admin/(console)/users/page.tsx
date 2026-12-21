"use client";

import React, { useState } from "react";
import { Plus, KeyRound, UserX, UserCheck, Trash2, ShieldCheck, Shield, Pencil } from "lucide-react";
import { api, useFetch, Badge, Spinner, useToast, Modal, Field, ConfirmModal, fmtDate, timeAgo, ROLE_LABEL } from "@/components/admin/AdminUI";
import { useShell } from "@/components/admin/AdminShell";

type UserRow = { id: number; name: string; email: string; role: string; active: boolean; last_login_at: string | null; created_at: string; actions: number };
type Data = { users: UserRow[]; activeSupers: number; canManage: boolean };

const ROLES: { v: string; label: string; desc: string }[] = [
  { v: "super_admin", label: "Super Admin", desc: "Everything, including users, settings and activity logs" },
  { v: "admin", label: "Admin", desc: "Products, categories, enquiries, quotes, pages, content, media, settings" },
  { v: "content_manager", label: "Content Manager", desc: "Website content, blog, pages, media and SEO — no sales data" },
  { v: "sales_manager", label: "Sales Manager", desc: "Enquiries, quote requests and contact messages — no website editing" },
];

const ROLE_TONE: Record<string, string> = { super_admin: "navy", admin: "teal", content_manager: "blue", sales_manager: "amber" };

export default function UsersPage() {
  const { toast } = useToast();
  const { user: me } = useShell();
  const { data, loading, error, reload } = useFetch<Data>("/api/admin/users");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [pwUser, setPwUser] = useState<UserRow | null>(null);
  const [delUser, setDelUser] = useState<UserRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const [nf, setNf] = useState({ name: "", email: "", role: "sales_manager", password: "" });
  const [pw, setPw] = useState("");
  const [ef, setEf] = useState({ name: "", role: "" });

  const create = async () => {
    setErr("");
    if (nf.name.trim().length < 2) return setErr("Enter the full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nf.email.trim())) return setErr("Enter a valid email.");
    setBusy(true);
    const res = await api("/api/admin/users", { body: nf });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    toast(`${ROLE_LABEL[nf.role]} account created.`);
    setCreating(false);
    setNf({ name: "", email: "", role: "sales_manager", password: "" });
    void reload(true);
  };

  const patch = async (u: UserRow, body: Record<string, unknown>, msg: string) => {
    const res = await api(`/api/admin/users/${u.id}`, { method: "PATCH", body });
    if (!res.ok) { toast(res.error, "err"); return false; }
    toast(msg);
    void reload(true);
    return true;
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusy(true);
    const ok = await patch(editing, { name: ef.name, role: ef.role }, "Account updated.");
    setBusy(false);
    if (ok) setEditing(null);
  };

  const resetPw = async () => {
    if (!pwUser) return;
    setErr("");
    setBusy(true);
    const res = await api(`/api/admin/users/${pwUser.id}`, { method: "PATCH", body: { password: pw } });
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
    toast(`Password reset for ${pwUser.name}. Their sessions were signed out.`);
    setPwUser(null);
    setPw("");
    void reload(true);
  };

  const remove = async () => {
    if (!delUser) return;
    setBusy(true);
    const res = await api(`/api/admin/users/${delUser.id}`, { method: "DELETE", body: {} });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); setDelUser(null); return; }
    toast("Account deleted.");
    setDelUser(null);
    void reload(true);
  };

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Admin Users</h1>
          <div className="a-sub">Team accounts and role-based access. There is no public registration — accounts are created here only.</div>
        </div>
        {data?.canManage && <button className="a-btn teal" onClick={() => { setErr(""); setCreating(true); }}><Plus size={14} /> New user</button>}
      </div>

      {data?.canManage === false && (
        <div className="a-card a-card-pad" style={{ color: "var(--a-mut)" }}>Only a Super Admin can view and manage admin users.</div>
      )}

      {loading && !data && <div className="a-card"><Spinner /></div>}
      {error && <div className="a-card a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}

      {data && data.canManage && (
        <>
          <div className="a-role-grid a-mb16">
            {ROLES.map((r) => (
              <div key={r.v} className="a-card a-card-pad">
                <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 5 }}>
                  <Badge tone={ROLE_TONE[r.v]}>{r.label}</Badge>
                  <span className="a-tnum a-faint" style={{ fontSize: 11.5 }}>{data.users.filter((u) => u.role === r.v).length} user{data.users.filter((u) => u.role === r.v).length === 1 ? "" : "s"}</span>
                </div>
                <div className="a-mut" style={{ fontSize: 12, lineHeight: 1.5 }}>{r.desc}</div>
              </div>
            ))}
          </div>

          <div className="a-card">
            <div className="a-tablewrap">
              <table className="a-table">
                <thead>
                  <tr><th>User</th><th>Role</th><th>Status</th><th className="a-hide-sm">Last login</th><th className="a-hide-sm">Activity</th><th className="right">Actions</th></tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="a-row-main">{u.name} {u.id === me.id && <span className="a-badge teal plain" style={{ marginLeft: 4 }}>You</span>}</div>
                        <div className="a-row-sub">{u.email} · joined {fmtDate(u.created_at, false)}</div>
                      </td>
                      <td><Badge tone={ROLE_TONE[u.role] || "grey"}>{ROLE_LABEL[u.role] || u.role}</Badge></td>
                      <td><Badge tone={u.active ? "green" : "grey"}>{u.active ? "Active" : "Deactivated"}</Badge></td>
                      <td className="a-hide-sm a-mut" title={u.last_login_at ? fmtDate(u.last_login_at) : "Never"}>{u.last_login_at ? timeAgo(u.last_login_at) : "Never"}</td>
                      <td className="a-hide-sm a-tnum a-mut">{u.actions} actions</td>
                      <td className="right tight">
                        <div className="a-row" style={{ gap: 4, justifyContent: "flex-end" }}>
                          {u.id !== me.id && (
                            u.active
                              ? <button className="a-btn sm" title="Deactivate" onClick={() => void patch(u, { active: false }, `${u.name} deactivated and signed out.`)}><UserX size={12} /></button>
                              : <button className="a-btn sm" title="Activate" onClick={() => void patch(u, { active: true }, `${u.name} reactivated.`)}><UserCheck size={12} /></button>
                          )}
                          <button className="a-btn sm" title="Reset password" onClick={() => { setErr(""); setPw(""); setPwUser(u); }}><KeyRound size={12} /></button>
                          <button className="a-btn sm" title="Edit" onClick={() => { setEf({ name: u.name, role: u.role }); setEditing(u); }}><Pencil size={12} /></button>
                          {u.id !== me.id && <button className="a-btn sm danger" title="Delete" onClick={() => setDelUser(u)}><Trash2 size={12} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="a-card a-card-pad a-mt16" style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12.5 }}>
            <ShieldCheck size={16} style={{ color: "var(--a-ok)", flex: "0 0 auto", marginTop: 1 }} />
            <div className="a-mut">
              <b style={{ color: "var(--a-ink)" }}>Safety rails:</b> the only active Super Admin cannot be demoted, deactivated or deleted — you must promote another Super Admin first. Permissions are enforced on the server for every request, not just hidden in this interface. {data.activeSupers === 1 ? "There is currently exactly one active Super Admin." : `${data.activeSupers} active Super Admins.`}
            </div>
          </div>
        </>
      )}

      {creating && (
        <Modal title="Create admin user" onClose={() => setCreating(false)} footer={<><button className="a-btn" onClick={() => setCreating(false)} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void create()} disabled={busy}>Create user</button></>}>
          {err && <div className="a-err-text">{err}</div>}
          <div className="a-grid-2">
            <Field label="Full name"><input className="a-input" value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} autoFocus /></Field>
            <Field label="Email"><input className="a-input" type="email" value={nf.email} onChange={(e) => setNf({ ...nf, email: e.target.value })} /></Field>
          </div>
          <Field label="Role">
            <select className="a-select" value={nf.role} onChange={(e) => setNf({ ...nf, role: e.target.value })}>
              {ROLES.map((r) => <option key={r.v} value={r.v}>{r.label} — {r.desc}</option>)}
            </select>
          </Field>
          <Field label="Temporary password" hint="At least 10 characters, with upper and lower case and a number. Share it securely — the user can change it in their profile.">
            <input className="a-input" type="text" value={nf.password} onChange={(e) => setNf({ ...nf, password: e.target.value })} autoComplete="off" />
          </Field>
        </Modal>
      )}
      {editing && (
        <Modal title={`Edit ${editing.name}`} onClose={() => setEditing(null)} footer={<><button className="a-btn" onClick={() => setEditing(null)} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void saveEdit()} disabled={busy}>Save changes</button></>}>
          <Field label="Full name"><input className="a-input" value={ef.name} onChange={(e) => setEf({ ...ef, name: e.target.value })} /></Field>
          <Field label="Role"><select className="a-select" value={ef.role} onChange={(e) => setEf({ ...ef, role: e.target.value })}>{ROLES.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}</select></Field>
        </Modal>
      )}
      {pwUser && (
        <Modal title={`Reset password — ${pwUser.name}`} onClose={() => setPwUser(null)} footer={<><button className="a-btn" onClick={() => setPwUser(null)} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void resetPw()} disabled={busy}>Reset password</button></>}>
          {err && <div className="a-err-text">{err}</div>}
          <p className="a-hint">This immediately signs the user out everywhere and requires the new password at next sign-in. 10+ characters, mixed case, at least one number.</p>
          <Field label="New password"><input className="a-input" type="text" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" /></Field>
        </Modal>
      )}
      {delUser && (
        <ConfirmModal title={`Delete ${delUser.name}?`} body="The account is removed permanently. Activity logs they created are kept for the audit trail. Consider deactivating instead if you may want them back." confirmLabel="Delete account" danger busy={busy} onClose={() => setDelUser(null)} onConfirm={() => void remove()} />
      )}
      <style>{`.a-role-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; } @media (max-width: 1100px) { .a-role-grid { grid-template-columns: repeat(2, 1fr); } } @media (max-width: 640px) { .a-role-grid { grid-template-columns: 1fr; } }`}</style>
    </>
  );
}
