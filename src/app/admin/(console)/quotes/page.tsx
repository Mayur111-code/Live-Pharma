"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Download, Archive, ArchiveRestore, Trash2, RefreshCw, CheckSquare, Square } from "lucide-react";
import { api, useFetch, useDebounced, Badge, Empty, Pager, Spinner, STATUS_LABEL, STATUS_BADGE, useToast, ConfirmModal, timeAgo, fmtDate } from "@/components/admin/AdminUI";

type Row = {
  id: number; ref: string; name: string; company: string | null; email: string; country: string | null; category: string | null;
  product: string | null; quantity: string | null; status: string; assigned_to: number | null; assigned_name: string | null;
  follow_up_date: string | null; quote_ref: string | null; quote_amount: number | null; quote_currency: string | null;
  archived: number; created_at: string;
};
type Data = { quotes: Row[]; total: number; page: number; perPage: number; pages: number; statusCounts: Record<string, number>; users: { id: number; name: string }[]; canManage: boolean };

const STATUSES = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];

export default function QuotesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [status, setStatus] = useState("");
  const [assigned, setAssigned] = useState("");
  const [archived, setArchived] = useState(false);
  const [sort, setSort] = useState("newest");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  const url = useMemo(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    if (status) p.set("status", status);
    if (assigned) p.set("assigned", assigned);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (archived) p.set("archived", "1");
    p.set("sort", sort);
    p.set("page", String(page));
    p.set("perPage", "25");
    return `/api/admin/quotes?${p.toString()}`;
  }, [dq, status, assigned, from, to, archived, sort, page]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  useEffect(() => setPage(1), [dq, status, assigned, from, to, archived, sort]);
  useEffect(() => setSel(new Set()), [url]);

  const rows = data?.quotes || [];
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.id));

  const bulk = async (action: string) => {
    if (!sel.size) return;
    setBusy(action);
    const res = await api<{ changed?: number; deleted?: number }>("/api/admin/quotes", { method: "PATCH", body: { action, ids: Array.from(sel) } });
    setBusy("");
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(action === "delete" ? `${res.deleted} quote request(s) deleted.` : action === "archive" ? `${res.changed} quote request(s) archived.` : "Restored.");
    setSel(new Set());
    void reload(true);
  };

  const exportUrl = useMemo(() => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    return `/api/admin/quotes/export?${p.toString()}`;
  }, [status, from, to]);

  const totalAll = data ? Object.values(data.statusCounts).reduce((a, b) => a + b, 0) : 0;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Quote Requests</h1>
          <div className="a-sub">Formal quote requests from the Request-a-Quote desk — tracked separately from product enquiries.</div>
        </div>
        <div className="a-row">
          <a className="a-btn" href={exportUrl} target="_blank" rel="noreferrer"><Download size={14} /> Export CSV</a>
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
            <input placeholder="Name, company, email, product, ref…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search quote requests" />
          </div>
          <select className="a-select sm" value={assigned} onChange={(e) => setAssigned(e.target.value)} aria-label="Assigned to" style={{ width: 150 }}>
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="unassigned">Unassigned</option>
            {data?.users.map((u) => <option key={u.id} value={String(u.id)}>{u.name}</option>)}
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
            <span className="a-grow" />
            {archived ? (
              <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("unarchive")}><ArchiveRestore size={12} /> Restore</button>
            ) : (
              <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("archive")}><Archive size={12} /> Archive</button>
            )}
            <button className="a-btn sm danger" disabled={!!busy} onClick={() => setConfirmDel(true)}><Trash2 size={12} /> Delete</button>
            <button className="a-btn sm ghost" onClick={() => setSel(new Set())}>Clear</button>
          </div>
        )}

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
        {loading && !data && <Spinner />}

        {data && rows.length === 0 && (
          <Empty title={archived ? "No archived quote requests" : "No quote requests in this view"} sub={dq || status || assigned ? "Try clearing a filter." : "Quote requests submitted from /request-a-quote land here."} />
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
                    <th className="a-hide-sm">Product / qty</th>
                    <th>Status</th>
                    <th className="a-hide-sm">Quotation</th>
                    <th className="a-hide-sm">Assigned</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="clickable" onClick={() => router.push(`/admin/quotes/${r.id}`)}>
                      <td className="tight" onClick={(e) => e.stopPropagation()}>
                        {data?.canManage ? (
                          <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => setSel((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} aria-label={`Select ${r.ref}`}>
                            {sel.has(r.id) ? <CheckSquare size={15} style={{ color: "var(--a-accent)" }} /> : <Square size={15} />}
                          </button>
                        ) : null}
                      </td>
                      <td className="tight"><span className="a-tnum" style={{ fontWeight: 700, fontSize: 12 }}>{r.ref}</span>{r.archived ? <span className="a-badge amber plain" style={{ marginLeft: 5 }}>Archived</span> : null}</td>
                      <td>
                        <div className="a-row-main">{r.name}</div>
                        <div className="a-row-sub">{r.company ? `${r.company} · ` : ""}{r.country || r.email}</div>
                      </td>
                      <td className="a-hide-sm">
                        <div style={{ fontWeight: 600 }} className="a-trunc">{r.product || "—"}</div>
                        <div className="a-row-sub">{r.quantity || "—"}{r.category ? ` · ${r.category}` : ""}</div>
                      </td>
                      <td><Badge tone={STATUS_BADGE[r.status] || "grey"}>{STATUS_LABEL[r.status] || r.status}</Badge></td>
                      <td className="a-hide-sm">
                        {r.quote_ref || r.quote_amount != null ? (
                          <div>
                            <div className="a-tnum" style={{ fontWeight: 650 }}>{r.quote_amount != null ? `${r.quote_currency || "USD"} ${Number(r.quote_amount).toLocaleString("en-IN")}` : "Amount TBD"}</div>
                            <div className="a-row-sub">{r.quote_ref || "—"}</div>
                          </div>
                        ) : <span className="a-faint">—</span>}
                      </td>
                      <td className="a-hide-sm a-mut">{r.assigned_name || <span className="a-faint">Unassigned</span>}</td>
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
        <ConfirmModal title="Delete selected quote requests?" body={`${sel.size} quote request(s), their notes and attachments will be permanently removed. Archive is usually safer.`} confirmLabel="Delete permanently" danger busy={!!busy} onClose={() => setConfirmDel(false)} onConfirm={async () => { setConfirmDel(false); await bulk("delete"); }} />
      )}
    </>
  );
}
