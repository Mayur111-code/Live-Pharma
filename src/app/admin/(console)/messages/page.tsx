"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { Search, Download, Archive, Trash2, Mail, MailOpen, Reply, RefreshCw, CheckSquare, Square, StickyNote, Clock, X, ExternalLink } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, useFetch, useDebounced, Badge, Empty, Pager, Spinner, useToast, ConfirmModal, fmtDate, timeAgo } from "@/components/admin/AdminUI";

type Msg = {
  id: number; ref: string; name: string; email: string; phone: string | null; subject: string | null; message: string;
  source_page: string | null; read_at: string | null; replied_at: string | null; replied_by: number | null; archived: number; created_at: string;
};
type Data = { messages: Msg[]; total: number; page: number; perPage: number; pages: number; stats: { total: number; unread: number; replied: number; archived: number }; canManage: boolean };
type Detail = { message: Msg & { replied_by_name?: string | null }; notes: { id: number; user_name: string; body: string; created_at: string }[]; events: { id: number; detail: string; created_at: string; user_name: string | null }[]; canManage: boolean };

function MessagesInner() {
  const { toast } = useToast();
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [filter, setFilter] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const [openId, setOpenId] = useState<number | null>(() => {
    const id = sp.get("id");
    return id ? Number(id) : null;
  });

  const url = useMemo(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    if (filter !== "all") p.set("filter", filter);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    p.set("page", String(page));
    p.set("perPage", "25");
    return `/api/admin/messages?${p.toString()}`;
  }, [dq, filter, from, to, page]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  useEffect(() => setPage(1), [dq, filter, from, to]);
  useEffect(() => setSel(new Set()), [url]);

  const rows = data?.messages || [];
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.id));

  const bulk = async (action: string) => {
    if (!sel.size) return;
    setBusy(action);
    const res = await api<{ changed?: number; deleted?: number }>("/api/admin/messages", { method: "PATCH", body: { action, ids: Array.from(sel) } });
    setBusy("");
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(action === "delete" ? `${res.deleted} message(s) deleted.` : action === "archive" ? `${res.changed} message(s) archived.` : action === "read" ? "Marked as read." : action === "unread" ? "Marked as unread." : "Restored.");
    setSel(new Set());
    void reload(true);
  };

  const exportUrl = useMemo(() => {
    const p = new URLSearchParams();
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    return `/api/admin/messages/export?${p.toString()}`;
  }, [from, to]);

  const counts = data?.stats;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Contact Messages</h1>
          <div className="a-sub">The contact desk inbox — read, reply by email and keep internal notes.</div>
        </div>
        <div className="a-row">
          <a className="a-btn" href={exportUrl} target="_blank" rel="noreferrer"><Download size={14} /> Export CSV</a>
        </div>
      </div>

      <div className="a-card">
        <div className="a-tabs">
          <button className={`a-tab ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>All<span className="n">{counts?.total ?? 0}</span></button>
          <button className={`a-tab ${filter === "unread" ? "on" : ""}`} onClick={() => setFilter("unread")}>Unread<span className="n">{counts?.unread ?? 0}</span></button>
          <button className={`a-tab ${filter === "replied" ? "on" : ""}`} onClick={() => setFilter("replied")}>Replied<span className="n">{counts?.replied ?? 0}</span></button>
          <button className={`a-tab ${filter === "archived" ? "on" : ""}`} onClick={() => setFilter("archived")}>Archived<span className="n">{counts?.archived ?? 0}</span></button>
        </div>
        <div className="a-toolbar">
          <div className="a-searchbox">
            <Search size={13.5} />
            <input placeholder="Name, email, subject, ref…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search messages" />
          </div>
          <input className="a-input sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From" style={{ width: 135 }} />
          <input className="a-input sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To" style={{ width: 135 }} />
          <span className="a-grow" />
          <button className="a-btn sm ghost" onClick={() => void reload(true)} title="Refresh"><RefreshCw size={13} /></button>
        </div>

        {sel.size > 0 && data?.canManage && (
          <div className="a-toolbar" style={{ background: "var(--a-accent-soft)", borderBottom: "1px solid #cfe6e4" }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--a-accent-ink)" }}>{sel.size} selected</span>
            <span className="a-grow" />
            <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("read")}><MailOpen size={12} /> Mark read</button>
            <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("unread")}><Mail size={12} /> Mark unread</button>
            {filter === "archived" ? <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("unarchive")}>Restore</button> : <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("archive")}><Archive size={12} /> Archive</button>}
            <button className="a-btn sm danger" disabled={!!busy} onClick={() => setConfirmDel(true)}><Trash2 size={12} /> Delete</button>
            <button className="a-btn sm ghost" onClick={() => setSel(new Set())}>Clear</button>
          </div>
        )}

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
        {loading && !data && <Spinner />}

        {data && rows.length === 0 && (
          <Empty title={filter === "archived" ? "Nothing archived" : filter === "unread" ? "Inbox zero — nothing unread" : "No messages in this view"} sub={dq || from || to ? "Try widening the filters." : "Messages sent from the contact page land here."} />
        )}

        {rows.length > 0 && (
          <>
            <div className="a-tablewrap">
              <table className="a-table">
                <thead>
                  <tr>
                    <th className="tight">{data?.canManage ? <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => setSel(allSel ? new Set() : new Set(rows.map((r) => r.id)))} aria-label="Select all">{allSel ? <CheckSquare size={15} /> : <Square size={15} />}</button> : null}</th>
                    <th>From</th>
                    <th>Subject & preview</th>
                    <th>State</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="clickable" style={{ background: !r.read_at ? "#f4faf9" : undefined }} onClick={() => setOpenId(r.id)}>
                      <td className="tight" onClick={(e) => e.stopPropagation()}>
                        {data?.canManage ? (
                          <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => setSel((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; })} aria-label={`Select message from ${r.name}`}>
                            {sel.has(r.id) ? <CheckSquare size={15} style={{ color: "var(--a-accent)" }} /> : <Square size={15} />}
                          </button>
                        ) : null}
                      </td>
                      <td>
                        <div className="a-row-main" style={{ fontWeight: r.read_at ? 600 : 750 }}>{r.name} {!r.read_at && <span style={{ width: 6, height: 6, borderRadius: 3, background: "var(--a-accent)", display: "inline-block", marginLeft: 4, verticalAlign: "middle" }} />}</div>
                        <div className="a-row-sub">{r.email} · {r.ref}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: r.read_at ? 600 : 750 }}>{r.subject || "(no subject)"}</div>
                        <div className="a-row-sub a-trunc" style={{ maxWidth: 420 }}>{r.message}</div>
                      </td>
                      <td className="a-nowrap">
                        {r.replied_at ? <Badge tone="green">Replied</Badge> : r.read_at ? <Badge tone="grey">Read</Badge> : <Badge tone="blue">Unread</Badge>}
                        {r.archived ? <Badge tone="amber" >Archived</Badge> : null}
                      </td>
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

      {openId && <MessageModal id={openId} onClose={() => { setOpenId(null); if (sp.get("id")) router.replace("/admin/messages"); void reload(true); }} />}

      {confirmDel && (
        <ConfirmModal title="Delete selected messages?" body={`${sel.size} message(s) and their notes will be permanently removed.`} confirmLabel="Delete permanently" danger busy={!!busy} onClose={() => setConfirmDel(false)} onConfirm={async () => { setConfirmDel(false); await bulk("delete"); }} />
      )}
    </>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="a-card"><Spinner /></div>}>
      <MessagesInner />
    </Suspense>
  );
}

function MessageModal({ id, onClose }: { id: number; onClose: () => void }) {
  const { toast } = useToast();
  const { data, loading, reload } = useFetch<Detail>(`/api/admin/messages/${id}`);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [replying, setReplying] = useState(false);

  const m = data?.message;

  const addNote = async () => {
    if (note.trim().length < 2) { toast("Write a note first.", "err"); return; }
    setBusy(true);
    const res = await api(`/api/admin/messages/${id}/notes`, { body: { body: note.trim() } });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setNote("");
    toast("Note added.");
    void reload(true);
  };

  const patch = async (body: Record<string, unknown>, msg: string) => {
    const res = await api(`/api/admin/messages/${id}`, { method: "PATCH", body });
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(msg);
    void reload(true);
  };

  const markReplied = async () => {
    setReplying(true);
    await api(`/api/admin/messages/${id}`, { method: "PATCH", body: { markReplied: true } });
    window.location.href = `mailto:${m?.email}?subject=${encodeURIComponent(`RE: ${m?.subject || "Your message to LIVE PHARMA"}`)}`;
    setReplying(false);
    void reload(true);
  };

  return (
    <div className="a-modal-veil" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="a-modal wide" role="dialog" aria-modal="true" style={{ maxWidth: 680 }}>
        <div className="a-modal-head">
          <div>
            <h3>{m ? m.subject || "(no subject)" : "Message"}</h3>
            {m && <div className="a-mut" style={{ fontSize: 12.5, marginTop: 2 }}>{m.name} · {m.email} · {m.ref}</div>}
          </div>
          <button className="a-icobtn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        {loading && !data ? <Spinner /> : data && m && (
          <div className="a-modal-body" style={{ gap: 14 }}>
            <div className="a-row" style={{ gap: 6 }}>
              {data.canManage && (
                <>
                  <a className="a-btn sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`RE: ${m.subject || "Your message to LIVE PHARMA"}`)}`}><Reply size={12} /> Open in email</a>
                  <button className="a-btn sm teal" disabled={replying} onClick={() => void markReplied()}><Reply size={12} /> Reply & mark replied</button>
                  {m.archived ? <button className="a-btn sm" onClick={() => void patch({ archived: false }, "Restored.")}>Restore</button> : <button className="a-btn sm" onClick={() => void patch({ archived: true }, "Archived.")}><Archive size={12} /> Archive</button>}
                </>
              )}
              {m.phone && <a className="a-btn sm" href={`tel:${m.phone.replace(/[^+\d]/g, "")}`}>{m.phone}</a>}
            </div>

            <div style={{ background: "#f7f9fa", border: "1px solid var(--a-line)", borderRadius: 8, padding: "13px 15px", fontSize: 13.5, lineHeight: 1.65, whiteSpace: "pre-line", color: "var(--a-ink-2)" }}>{m.message}</div>

            <div className="a-row" style={{ fontSize: 11.5, color: "var(--a-faint)", gap: 14 }}>
              <span><Clock size={11} style={{ verticalAlign: "-1px" }} /> Received {fmtDate(m.created_at)}</span>
              {m.source_page && <span>From <span style={{ fontWeight: 650 }}>{m.source_page}</span></span>}
              {m.replied_at && <span>Replied {fmtDate(m.replied_at)} by {m.replied_by_name || "staff"} <Badge tone="green">Replied</Badge></span>}
            </div>

            <hr className="a-divider" style={{ margin: 0 }} />

            <div className="a-col" style={{ gap: 8 }}>
              <span className="a-label"><StickyNote size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} /> Internal notes <span className="opt">never visible to the sender</span></span>
              {data.canManage && (
                <>
                  <textarea className="a-textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add context for the team…" />
                  <button className={`a-btn sm teal ${busy ? "spin" : ""}`} style={{ alignSelf: "flex-start" }} disabled={busy || note.trim().length < 2} onClick={() => void addNote()}>Add note</button>
                </>
              )}
              {data.notes.length === 0 && <span className="a-hint">No notes on this message.</span>}
              {data.notes.map((n) => (
                <div key={n.id} style={{ borderTop: "1px solid var(--a-line-soft)", paddingTop: 8 }}>
                  <div className="a-row" style={{ justifyContent: "space-between" }}><b style={{ fontSize: 12.5 }}>{n.user_name}</b><span className="a-faint" style={{ fontSize: 11 }}>{timeAgo(n.created_at)}</span></div>
                  <div style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-line", color: "var(--a-ink-2)" }}>{n.body}</div>
                </div>
              ))}
            </div>

            {data.events.length > 0 && (
              <div className="a-col" style={{ gap: 6 }}>
                <span className="a-label">History</span>
                <div className="a-timeline">
                  {data.events.map((e) => (
                    <div key={e.id} className="a-tl-item" style={{ padding: "6px 0" }}>
                      <div className="txt"><span>{e.detail}</span><div className="when">{fmtDate(e.created_at)}</div></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
