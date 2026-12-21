"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Download, Archive, Trash2, RefreshCw, CheckSquare, Square, Plus, Inbox } from "lucide-react";
import { api, useFetch, useDebounced, Badge, Empty, Pager, Spinner, STATUS_LABEL, STATUS_BADGE, useToast, ConfirmModal, fmtDate, timeAgo, Modal, Field } from "@/components/admin/AdminUI";

type Row = {
  id: number; ref: string; name: string; company: string | null; email: string; phone: string | null; country: string | null;
  product_name: string | null; category: string | null; quantity: string | null; grade: string | null; status: string;
  assigned_to: number | null; assigned_name: string | null; follow_up_date: string | null; archived: number; created_at: string;
  source_page: string | null;
};
type Data = {
  enquiries: Row[]; total: number; page: number; perPage: number; pages: number;
  statusCounts: Record<string, number>; users: { id: number; name: string; role: string }[]; categories: { slug: string; display: string }[]; canManage: boolean;
};

const STATUSES = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];

export default function EnquiriesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [status, setStatus] = useState("");
  const [assigned, setAssigned] = useState("");
  const [category, setCategory] = useState("");
  const [archived, setArchived] = useState(false);
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const url = useMemo(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    if (status) p.set("status", status);
    if (assigned) p.set("assigned", assigned);
    if (category) p.set("category", category);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (archived) p.set("archived", "1");
    p.set("sort", sort);
    p.set("page", String(page));
    p.set("perPage", "25");
    return `/api/admin/enquiries?${p.toString()}`;
  }, [dq, status, assigned, category, from, to, archived, sort, page]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  useEffect(() => setPage(1), [dq, status, assigned, category, from, to, archived, sort]);
  useEffect(() => setSel(new Set()), [url]);

  const rows = data?.enquiries || [];
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.id));

  const bulk = async (action: string, extra: Record<string, unknown> = {}) => {
    if (!sel.size) return;
    setBusy(action);
    const res = await api<{ changed?: number; deleted?: number }>("/api/admin/enquiries", { method: "PATCH", body: { action, ids: Array.from(sel), ...extra } });
    setBusy("");
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(action === "delete" ? `${res.deleted} enquiry(ies) deleted.` : action === "archive" ? `${res.changed} enquiry(ies) archived.` : "Updated.");
    setSel(new Set());
    void reload(true);
  };

  const exportUrl = useMemo(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    return `/api/admin/enquiries/export?${p.toString()}`;
  }, [status, from, to]);

  const totalAll = data ? Object.values(data.statusCounts).reduce((a, b) => a + b, 0) : 0;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Product Enquiries</h1>
          <div className="a-sub">Every enquiry submitted from the product and quote forms, with its full working history.</div>
        </div>
        <div className="a-row">
          <a className="a-btn" href={exportUrl} target="_blank" rel="noreferrer"><Download size={14} /> Export CSV</a>
          <button className="a-btn" onClick={() => setShowNew(true)}><Plus size={14} /> Log enquiry</button>
        </div>
      </div>

      <div className="a-card">
        <div className="a-tabs">
          <button className={`a-tab ${!archived && !status ? "on" : ""}`} onClick={() => { setStatus(""); setArchived(false); }}>All open<span className="n">{totalAll}</span></button>
          {STATUSES.map((s) => (
            <button key={s} className={`a-tab ${status === s ? "on" : ""}`} onClick={() => { setStatus(status === s ? "" : s); setArchived(false); }}>{STATUS_LABEL[s]}<span className="n">{data?.statusCounts[s] || 0}</span></button>
          ))}
          <button className={`a-tab ${archived ? "on" : ""}`} onClick={() => setArchived(!archived)}>Archived</button>
        </div>
        <div className="a-toolbar">
          <div className="a-searchbox">
            <Search size={13.5} />
            <input placeholder="Name, company, email, product, ref…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search enquiries" />
          </div>
          <select className="a-select sm" value={assigned} onChange={(e) => setAssigned(e.target.value)} aria-label="Assigned to" style={{ width: 150 }}>
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="unassigned">Unassigned</option>
            {data?.users.map((u) => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
          </select>
          <select className="a-select sm" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" style={{ width: 150 }}>
            <option value="">All categories</option>
            {data?.categories.map((c) => <option key={c.slug} value={c.slug}>{c.display}</option>)}
          </select>
          <select className="a-select sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" style={{ width: 150 }}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="followup">By follow-up date</option>
          </select>
          <input className="a-input sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From" style={{ width: 135 }} />
          <input className="a-input sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To" style={{ width: 135 }} />
          <span className="a-grow" />
          <button className="a-btn sm ghost" onClick={() => void reload(true)} title="Refresh"><RefreshCw size={13} /></button>
        </div>

        {sel.size > 0 && data?.canManage && (
          <div className="a-toolbar" style={{ background: "var(--a-accent-soft)", borderBottom: "1px solid #cfe6e4" }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--a-accent-ink)" }}>{sel.size} selected</span>
            <select className="a-select sm" style={{ width: 150 }} defaultValue="" onChange={(e) => { if (e.target.value) { void bulk("status", { status: e.target.value }); e.target.value = ""; } }}>
              <option value="" disabled>Set status…</option>
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
            <span className="a-grow" />
            {archived ? <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("unarchive")}>Restore</button> : <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("archive")}><Archive size={12} /> Archive</button>}
            <button className="a-btn sm danger" disabled={!!busy} onClick={() => setConfirmDel(true)}><Trash2 size={12} /> Delete</button>
            <button className="a-btn sm ghost" onClick={() => setSel(new Set())}>Clear</button>
          </div>
        )}

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
        {loading && !data && <Spinner />}

        {data && rows.length === 0 && (
          <Empty
            title={archived ? "No archived enquiries" : "No enquiries in this view"}
            sub={dq || status || assigned || category ? "Try clearing a filter to widen the net." : "When a buyer submits the enquiry or quote form, it appears here as a New enquiry."}
          />
        )}

        {rows.length > 0 && (
          <>
            <div className="a-tablewrap">
              <table className="a-table">
                <thead>
                  <tr>
                    <th className="tight">{data?.canManage ? <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => setSel(allSel ? new Set() : new Set(rows.map((r) => r.id)))} aria-label="Select all">{allSel ? <CheckSquare size={15} /> : <Square size={15} />}</button> : null}</th>
                    <th>Ref</th>
                    <th>Customer</th>
                    <th className="a-hide-sm">Product / category</th>
                    <th>Status</th>
                    <th className="a-hide-sm">Assigned</th>
                    <th className="a-hide-sm">Follow-up</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="clickable" onClick={() => router.push(`/admin/enquiries/${r.id}`)}>
                      <td className="tight" onClick={(e) => e.stopPropagation()}>
                        {data?.canManage ? (
                          <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => setSel((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} aria-label={`Select ${r.ref}`}>
                            {sel.has(r.id) ? <CheckSquare size={15} style={{ color: "var(--a-accent)" }} /> : <Square size={15} />}
                          </button>
                        ) : null}
                      </td>
                      <td className="tight"><span className="a-tnum" style={{ fontWeight: 700, fontSize: 12, letterSpacing: "0.01em" }}>{r.ref}</span>{r.archived ? <span className="a-badge amber plain" style={{ marginLeft: 5 }}>Archived</span> : null}</td>
                      <td>
                        <div className="a-row-main">{r.name}</div>
                        <div className="a-row-sub">{r.company ? `${r.company} · ` : ""}{r.email}</div>
                      </td>
                      <td className="a-hide-sm">
                        <div style={{ fontWeight: 600 }} className="a-trunc">{r.product_name || "General enquiry"}</div>
                        <div className="a-row-sub">{r.category || "—"}</div>
                      </td>
                      <td><Badge tone={STATUS_BADGE[r.status] || "grey"}>{STATUS_LABEL[r.status] || r.status}</Badge></td>
                      <td className="a-hide-sm a-mut">{r.assigned_name || <span className="a-faint">Unassigned</span>}</td>
                      <td className="a-hide-sm a-tnum">{r.follow_up_date ? <span style={{ fontWeight: 700, color: "var(--a-accent-ink)" }}>{r.follow_up_date}</span> : <span className="a-faint">—</span>}</td>
                      <td className="a-nowrap a-mut" title={fmtDate(r.created_at)}>{timeAgo(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data && <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
          </>
        )}
      </div>

      {confirmDel && (
        <ConfirmModal title="Delete selected enquiries?" body={`${sel.size} enquiry(ies) and all their notes and history will be permanently removed. This cannot be undone — archive is usually the safer choice.`} confirmLabel="Delete permanently" danger busy={!!busy} onClose={() => setConfirmDel(false)} onConfirm={async () => { setConfirmDel(false); await bulk("delete"); }} />
      )}
      {showNew && <ManualEnquiryModal onClose={() => setShowNew(false)} onSaved={(id) => { setShowNew(false); router.push(`/admin/enquiries/${id}`); }} />}
    </>
  );
}

/** Staff-logged enquiry (e.g. received by phone or email) — goes through the same table with an ENQ ref. */
function ManualEnquiryModal({ onClose, onSaved }: { onClose: () => void; onSaved: (id: number) => void }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({ name: "", company: "", email: "", phone: "", country: "", product_name: "", category: "", quantity: "", grade: "", message: "", source_page: "Logged manually by staff" });

  const save = async () => {
    setErr("");
    if (f.name.trim().length < 2) return setErr("Customer name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) return setErr("A valid email is required.");
    setBusy(true);
    const res = await api<{ id: number }>("/api/admin/enquiries/record", { body: f });
    setBusy(false);
    if (!res.ok) return setErr(res.error);
    toast("Enquiry recorded.");
    onSaved((res as unknown as { id: number }).id);
  };

  return (
    <Modal wide title="Log an enquiry received elsewhere" onClose={onClose} footer={<><button className="a-btn" onClick={onClose} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void save()} disabled={busy}>Record enquiry</button></>}>
      <p className="a-hint">Use this only for genuine enquiries received by phone or email — it creates a real record alongside website submissions, marked with its source.</p>
      {err && <div className="a-err-text">{err}</div>}
      <div className="a-grid-2">
        <Field label="Customer name"><input className="a-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Company" optional><input className="a-input" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></Field>
        <Field label="Email"><input className="a-input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Phone" optional><input className="a-input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
      </div>
      <div className="a-grid-2">
        <Field label="Country" optional><input className="a-input" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></Field>
        <Field label="Product" optional><input className="a-input" value={f.product_name} onChange={(e) => setF({ ...f, product_name: e.target.value })} /></Field>
        <Field label="Category" optional><input className="a-input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></Field>
        <Field label="Quantity" optional><input className="a-input" value={f.quantity} onChange={(e) => setF({ ...f, quantity: e.target.value })} /></Field>
      </div>
      <Field label="Message / requirement" optional><textarea className="a-textarea" rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
    </Modal>
  );
}
