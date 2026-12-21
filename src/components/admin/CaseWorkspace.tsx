"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Phone, Mail, StickyNote, CalendarClock, Paperclip, Trash2, Download, X, CheckCircle2, Circle, Clock, UserCheck, FileText, ExternalLink, MessageSquare, Upload, MapPin, Building2, Tag, Boxes, Hash,
} from "lucide-react";
import { api, Badge, ConfirmModal, Field, Spinner, STATUS_LABEL, STATUS_BADGE, fmtDate, timeAgo, bytes, useToast, Modal } from "@/components/admin/AdminUI";
import { useShell } from "@/components/admin/AdminShell";

type Kind = "enquiry" | "quote";

type Note = { id: number; user_name: string; body: string; created_at: string };
type Event = { id: number; user_name: string | null; type: string; detail: string; created_at: string };
type FollowUp = { id: number; title: string; due_date: string; note: string | null; completed: number; created_at: string };
type Attachment = { id: number; filename: string; mime: string | null; size: number | null; uploaded_at: string };
type UserRow = { id: number; name: string; role: string };

type Row = {
  id: number; ref: string; name: string; company: string | null; email: string; phone: string | null; country: string | null;
  category: string | null; product_name?: string | null; product?: string | null; quantity: string | null;
  grade?: string | null; destination?: string | null; incoterms?: string | null; documentation?: string | null;
  message: string | null; source_page: string | null; status: string; assigned_to: number | null; assigned_name?: string | null;
  follow_up_date: string | null; archived: number; created_at: string; updated_at: string;
  quote_ref?: string | null; quote_amount?: number | null; quote_currency?: string | null; quote_date?: string | null; quotation_sent_at?: string | null; converted_at?: string | null;
};

const STATUSES = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];
const EVENT_ICON: Record<string, React.ComponentType<{ size?: number }>> = {
  status: CheckCircle2, assigned: UserCheck, follow_up: CalendarClock, note: StickyNote, attachment: Paperclip, replied: MessageSquare, mail: Mail, call: Phone, created: Circle,
};

function safeHref(url: string): string | null {
  if (url.startsWith("/") || url.startsWith("https://")) return url;
  return null;
}

export default function CaseWorkspace({ kind, id }: { kind: Kind; id: number }) {
  const { toast } = useToast();
  const router = useRouter();
  useShell();
  const [loaded, setLoaded] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [row, setRow] = useState<Row | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [canManage, setCanManage] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteBusy, setNoteBusy] = useState(false);
  const [fuDate, setFuDate] = useState("");
  const [fuTitle, setFuTitle] = useState("");
  const [fuBusy, setFuBusy] = useState(false);
  const [upBusy, setUpBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const [quoteModal, setQuoteModal] = useState(false);
  const [q, setQ] = useState({ quoteRef: "", quoteAmount: "", quoteCurrency: "USD", quoteDate: "" });
  const fileRef = useRef<HTMLInputElement>(null);
  const [attBusy, setAttBusy] = useState(false);

  const base = kind === "quote" ? "/api/admin/quotes" : "/api/admin/enquiries";

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoaded(false);
    const res = await api<{ enquiry?: Row; quote?: Row; notes: Note[]; events: Event[]; followUps: FollowUp[]; attachments: Attachment[]; users: UserRow[]; canManage: boolean }>(`${base}/${id}`);
    if (!res.ok) { setNotFound(true); setLoaded(true); return; }
    const r = (res as unknown as { enquiry?: Row; quote?: Row });
    const record = kind === "quote" ? r.quote! : r.enquiry!;
    setRow(record);
    setNotes((res as unknown as { notes: Note[] }).notes || []);
    setEvents((res as unknown as { events: Event[] }).events || []);
    setFollowUps((res as unknown as { followUps: FollowUp[] }).followUps || []);
    setAttachments((res as unknown as { attachments: Attachment[] }).attachments || []);
    setUsers((res as unknown as { users: UserRow[] }).users || []);
    setCanManage((res as unknown as { canManage: boolean }).canManage);
    setQ({ quoteRef: record.quote_ref || "", quoteAmount: record.quote_amount != null ? String(record.quote_amount) : "", quoteCurrency: record.quote_currency || "USD", quoteDate: record.quote_date || "" });
    setLoaded(true);
  }, [base, id, kind]);

  useEffect(() => { void load(); }, [load]);

  const patch = async (body: Record<string, unknown>, successMsg?: string): Promise<boolean> => {
    const res = await api(`${base}/${id}`, { method: "PATCH", body });
    if (!res.ok) { toast(res.error, "err"); return false; }
    if (successMsg) toast(successMsg);
    await load(true);
    return true;
  };

  const productName = useMemo(() => row ? (kind === "quote" ? row.product : row.product_name) : "", [row, kind]);
  const initialFu = row?.follow_up_date || "";

  const addNote = async () => {
    if (noteText.trim().length < 2) { toast("Write a note first.", "err"); return; }
    setNoteBusy(true);
    const res = await api(`${base}/${id}/notes`, { body: { body: noteText.trim() } });
    setNoteBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setNoteText("");
    toast("Internal note added.");
    void load(true);
  };

  const addFollowUp = async () => {
    if (!fuDate) { toast("Pick a date for the follow-up.", "err"); return; }
    setFuBusy(true);
    const res = await api("/api/admin/follow-ups", { body: { entityType: kind, entityId: id, dueDate: fuDate, title: fuTitle || "Follow up" } });
    setFuBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setFuDate(""); setFuTitle("");
    toast("Follow-up scheduled.");
    void load(true);
  };

  const toggleFollowUp = async (f: FollowUp) => {
    await api(`/api/admin/follow-ups/${f.id}`, { method: "PATCH", body: { completed: !f.completed } });
    void load(true);
  };

  const uploadAttachment = async (file: File) => {
    setAttBusy(true);
    const form = new FormData();
    form.append("entityType", kind);
    form.append("entityId", String(id));
    form.append("file", file);
    const res = await api("/api/admin/attachments", { form });
    setAttBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Attachment uploaded.");
    void load(true);
  };

  const deleteAttachment = async (a: Attachment) => {
    const res = await api(`/api/admin/attachments/${a.id}`, { method: "DELETE", body: {} });
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Attachment removed.");
    void load(true);
  };

  const saveQuoteFields = async () => {
    const amt = q.quoteAmount === "" ? null : Number(q.quoteAmount);
    if (amt !== null && (!Number.isFinite(amt) || amt < 0)) { toast("Enter a valid amount.", "err"); return; }
    const ok = await patch({ quoteRef: q.quoteRef, quoteAmount: amt, quoteCurrency: q.quoteCurrency, quoteDate: q.quoteDate }, "Quotation details saved.");
    if (ok) setQuoteModal(false);
  };

  const remove = async () => {
    setDelBusy(true);
    const res = await api(`${base}/${id}`, { method: "DELETE", body: {} });
    setDelBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(kind === "quote" ? "Quote request deleted." : "Enquiry deleted.");
    router.push(kind === "quote" ? "/admin/quotes" : "/admin/enquiries");
  };

  if (!loaded) return <div className="a-card"><Spinner label="Loading record…" /></div>;
  if (notFound || !row) {
    return (
      <div className="a-card a-card-pad">
        <b>{kind === "quote" ? "Quote request" : "Enquiry"} not found.</b> <span className="a-mut">It may have been deleted.</span>
        <div className="a-mt12"><Link href={kind === "quote" ? "/admin/quotes" : "/admin/enquiries"} className="a-btn"><ArrowLeft size={14} /> Back to list</Link></div>
      </div>
    );
  }

  const mailtoHref = `mailto:${row.email}?subject=${encodeURIComponent(`RE: Your ${kind === "quote" ? "quote request" : "enquiry"} ${row.ref} — LIVE PHARMA`)}`;
  const telHref = row.phone ? `tel:${row.phone.replace(/[^+\d]/g, "")}` : null;
  const isQuote = kind === "quote";

  return (
    <>
      <div className="a-page-head">
        <div>
          <Link href={isQuote ? "/admin/quotes" : "/admin/enquiries"} className="a-btn ghost sm" style={{ marginLeft: -8, marginBottom: 6 }}><ArrowLeft size={13} /> {isQuote ? "Quote Requests" : "Product Enquiries"}</Link>
          <h1 className="a-title" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="a-tnum">{row.ref}</span>
            <Badge tone={STATUS_BADGE[row.status] || "grey"}>{STATUS_LABEL[row.status] || row.status}</Badge>
            {row.archived ? <Badge tone="amber">Archived</Badge> : null}
          </h1>
          <div className="a-sub">{row.name}{row.company ? ` · ${row.company}` : ""} · received {fmtDate(row.created_at)}</div>
        </div>
        <div className="a-row">
          {canManage && (
            <select className="a-select" style={{ width: 190 }} value={row.status} onChange={(e) => void patch({ status: e.target.value }, "Status updated.")} aria-label="Set status">
              {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          )}
          {canManage && <button className="a-btn danger" onClick={() => setConfirmDel(true)}><Trash2 size={14} /> Delete</button>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,340px) minmax(0,1fr) minmax(0,300px)", gap: 16, alignItems: "start" }} className="a-case-grid">
        {/* Left: customer + details */}
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Customer</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 11 }}>
              <div>
                <div style={{ fontWeight: 750, fontSize: 15 }}>{row.name}</div>
                {row.company && <div className="a-mut" style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}><Building2 size={12} /> {row.company}</div>}
              </div>
              <a href={mailtoHref} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, color: "var(--a-accent-ink)", wordBreak: "break-all" }}><Mail size={14} style={{ flex: "0 0 auto" }} /> {row.email}</a>
              {row.phone && <a href={telHref || "#"} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600 }}><Phone size={14} /> {row.phone}</a>}
              {row.country && <div className="a-mut" style={{ fontSize: 12.5, display: "flex", alignItems: "center", gap: 5 }}><MapPin size={12} /> {row.country}</div>}
              <hr className="a-divider" />
              <div className="a-row" style={{ gap: 6 }}>
                <a className="a-btn sm" href={mailtoHref}><Mail size={12} /> Email customer</a>
                {telHref && <a className="a-btn sm" href={telHref}><Phone size={12} /> Call</a>}
              </div>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Requirement</h3></div>
            <div className="a-card-pad">
              <dl className="a-kv">
                <dt><Boxes size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />{isQuote ? "Product(s)" : "Product"}</dt><dd>{productName || "—"}</dd>
                <dt><Tag size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />Category</dt><dd>{row.category || "—"}</dd>
                <dt><Hash size={11} style={{ verticalAlign: "-1px", marginRight: 4 }} />Quantity</dt><dd>{row.quantity || "—"}</dd>
                {!isQuote && <><dt>Grade</dt><dd>{row.grade || "—"}</dd></>}
                {isQuote && (
                  <>
                    <dt>Destination</dt><dd>{row.destination || "—"}</dd>
                    <dt>Incoterms</dt><dd>{row.incoterms || "—"}</dd>
                    <dt>Documentation</dt><dd>{row.documentation || "—"}</dd>
                  </>
                )}
                <dt>Source page</dt><dd>{row.source_page ? (safeHref(row.source_page) ? <a href={safeHref(row.source_page)!} target="_blank" rel="noreferrer" style={{ color: "var(--a-accent-ink)", fontWeight: 600 }}>{row.source_page} <ExternalLink size={10} /></a> : row.source_page) : "—"}</dd>
                <dt>Received</dt><dd>{fmtDate(row.created_at)}</dd>
              </dl>
              {row.message && (
                <>
                  <hr className="a-divider" />
                  <div className="a-label" style={{ marginBottom: 5 }}>Message</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-line", color: "var(--a-ink-2)" }}>{row.message}</div>
                </>
              )}
            </div>
          </div>

          {isQuote && (
            <div className="a-card">
              <div className="a-card-head">
                <h3>Quotation</h3>
                {canManage && <button className="a-btn sm" onClick={() => setQuoteModal(true)}>Edit</button>}
              </div>
              <div className="a-card-pad">
                <dl className="a-kv">
                  <dt>Quotation ref</dt><dd>{row.quote_ref || <span className="a-faint">Not recorded</span>}</dd>
                  <dt>Amount</dt><dd className="a-tnum">{row.quote_amount != null ? `${row.quote_currency || "USD"} ${Number(row.quote_amount).toLocaleString("en-IN")}` : <span className="a-faint">—</span>}</dd>
                  <dt>Quote date</dt><dd>{row.quote_date || <span className="a-faint">—</span>}</dd>
                  <dt>Marked sent</dt><dd>{row.quotation_sent_at ? fmtDate(row.quotation_sent_at) : <span className="a-faint">Not sent</span>}</dd>
                  <dt>Converted</dt><dd>{row.converted_at ? fmtDate(row.converted_at) : <span className="a-faint">—</span>}</dd>
                </dl>
                <p className="a-hint a-mt12">“Quotation sent” can only be set once a reference is recorded or the quotation PDF is attached — the record never claims a send that did not happen.</p>
              </div>
            </div>
          )}

          <div className="a-card">
            <div className="a-card-head"><h3>Assignment & follow-up</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 12 }}>
              <Field label="Assigned to">
                <select className="a-select" value={row.assigned_to ?? ""} disabled={!canManage} onChange={(e) => void patch({ assignedTo: e.target.value ? Number(e.target.value) : null }, "Assignment updated.")}>
                  <option value="">Unassigned</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </Field>
              <Field label="Follow-up date">
                <input className="a-input" type="date" disabled={!canManage} value={initialFu} onChange={(e) => void patch({ followUpDate: e.target.value }, e.target.value ? "Follow-up date set." : "Follow-up date cleared.")} />
              </Field>
              {canManage && (
                <div className="a-field">
                  <span className="a-label">Schedule a tracked follow-up</span>
                  <input className="a-input sm" type="date" value={fuDate} onChange={(e) => setFuDate(e.target.value)} aria-label="Follow-up date" />
                  <input className="a-input sm" placeholder="Title (optional) — e.g. Send pricing" value={fuTitle} onChange={(e) => setFuTitle(e.target.value)} aria-label="Follow-up title" />
                  <button className={`a-btn sm ${fuBusy ? "spin" : ""}`} disabled={fuBusy || !fuDate} onClick={() => void addFollowUp()} style={{ alignSelf: "flex-start" }}><CalendarClock size={12} /> Add follow-up</button>
                </div>
              )}
              {followUps.length === 0 && <span className="a-hint">No tracked follow-ups yet.</span>}
              {followUps.map((f) => (
                <div key={f.id} className="a-row" style={{ gap: 8, alignItems: "flex-start", borderTop: "1px solid var(--a-line-soft)", paddingTop: 8 }}>
                  <button className="a-icobtn" style={{ width: 20, height: 20 }} onClick={() => void toggleFollowUp(f)} aria-label={f.completed ? "Mark pending" : "Mark done"}>
                    {f.completed ? <CheckCircle2 size={16} style={{ color: "var(--a-ok)" }} /> : <Circle size={16} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 650, fontSize: 12.5, textDecoration: f.completed ? "line-through" : "none", color: f.completed ? "var(--a-faint)" : undefined }}>{f.title}</div>
                    <div className="a-row-sub a-tnum">{f.due_date}{f.note ? ` · ${f.note}` : ""}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle: notes + timeline */}
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Internal notes</h3><span className="hint">Visible to staff only — never shown on the website</span></div>
            <div className="a-card-pad a-col" style={{ gap: 11 }}>
              {canManage && (
                <>
                  <textarea className="a-textarea" rows={3} placeholder="Add an internal note — call summary, pricing context, next step…" value={noteText} onChange={(e) => setNoteText(e.target.value)} aria-label="Internal note" />
                  <div className="a-row"><button className={`a-btn teal sm ${noteBusy ? "spin" : ""}`} disabled={noteBusy || noteText.trim().length < 2} onClick={() => void addNote()}><StickyNote size={12} /> Add note</button></div>
                </>
              )}
              {notes.length === 0 && <div className="a-mut" style={{ fontSize: 12.5 }}>No notes yet.</div>}
              {notes.map((n) => (
                <div key={n.id} style={{ borderTop: "1px solid var(--a-line-soft)", paddingTop: 10 }}>
                  <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 3 }}>
                    <b style={{ fontSize: 12.5 }}>{n.user_name}</b>
                    <span className="a-faint" style={{ fontSize: 11 }} title={fmtDate(n.created_at)}>{timeAgo(n.created_at)}</span>
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-line", color: "var(--a-ink-2)" }}>{n.body}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>History</h3><span className="hint">Every change to this record</span></div>
            <div className="a-card-pad">
              {events.length === 0 ? <div className="a-mut" style={{ fontSize: 12.5 }}>No history yet.</div> : (
                <div className="a-timeline">
                  {events.map((ev) => {
                    const Icon = EVENT_ICON[ev.type] || Clock;
                    return (
                      <div key={ev.id} className="a-tl-item">
                        <div className="ico"><Icon size={12.5} /></div>
                        <div className="txt">
                          <span>{ev.detail}</span>
                          <div className="when">{ev.user_name ? `${ev.user_name} · ` : ""}{fmtDate(ev.created_at)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: attachments + quick actions */}
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Attachments</h3><span className="hint">Private</span></div>
            <div className="a-card-pad a-col" style={{ gap: 10 }}>
              {canManage && (
                <>
                  <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadAttachment(f); e.target.value = ""; }} />
                  <button className={`a-btn sm ${attBusy ? "spin" : ""}`} disabled={attBusy} onClick={() => fileRef.current?.click()}><Upload size={12} /> {attBusy ? "Uploading…" : "Upload PDF (quotation, PO…)"}</button>
                </>
              )}
              {attachments.length === 0 && <span className="a-hint">No documents attached. PDFs only, 15 MB max — served exclusively through authenticated download links.</span>}
              {attachments.map((a) => (
                <div key={a.id} className="a-row" style={{ justifyContent: "space-between", gap: 6, borderTop: "1px solid var(--a-line-soft)", paddingTop: 8 }}>
                  <div className="a-row" style={{ gap: 7, minWidth: 0 }}>
                    <FileText size={15} style={{ color: "var(--a-err)", flex: "0 0 auto" }} />
                    <div style={{ minWidth: 0 }}>
                      <div className="a-trunc" style={{ fontSize: 12.5, fontWeight: 650 }}>{a.filename}</div>
                      <div className="a-faint" style={{ fontSize: 10.5 }}>{a.size ? bytes(a.size) : "PDF"} · {timeAgo(a.uploaded_at)}</div>
                    </div>
                  </div>
                  <div className="a-row" style={{ gap: 2 }}>
                    <a className="a-icobtn" href={`/api/admin/attachments/${a.id}`} title="Download" aria-label={`Download ${a.filename}`}><Download size={14} /></a>
                    {canManage && <button className="a-icobtn" onClick={() => void deleteAttachment(a)} title="Remove" aria-label={`Remove ${a.filename}`}><X size={14} /></button>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Quick actions</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 7 }}>
              <a className="a-btn sm block" href={mailtoHref}><Mail size={12} /> Open email draft</a>
              {telHref && <a className="a-btn sm block" href={telHref}><Phone size={12} /> Call {row.phone}</a>}
              {canManage && row.status === "new" && <button className="a-btn sm block teal" disabled={upBusy} onClick={async () => { setUpBusy(true); await patch({ status: "contacted" }, "Marked as contacted."); setUpBusy(false); }}><Phone size={12} /> Mark as contacted</button>}
              {canManage && !["converted", "closed", "rejected"].includes(row.status) && (
                <button className="a-btn sm block" disabled={upBusy} onClick={async () => { setUpBusy(true); await patch({ status: "converted" }, "Marked as converted."); setUpBusy(false); }}><CheckCircle2 size={12} /> Mark as converted</button>
              )}
              {canManage && !["closed", "rejected"].includes(row.status) && (
                <button className="a-btn sm block" disabled={upBusy} onClick={async () => { setUpBusy(true); await patch({ status: "closed" }, "Marked as closed."); setUpBusy(false); }}><X size={12} /> Close</button>
              )}
              {canManage && (row.archived ? (
                <button className="a-btn sm block" disabled={upBusy} onClick={async () => { setUpBusy(true); await patch({ archived: false }, "Restored."); setUpBusy(false); }}>Restore from archive</button>
              ) : (
                <button className="a-btn sm block" disabled={upBusy} onClick={async () => { setUpBusy(true); await patch({ archived: true }, "Archived."); setUpBusy(false); }}>Archive</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {confirmDel && (
        <ConfirmModal title={`Delete ${row.ref}?`} body="The record, its notes and history will be permanently removed. This cannot be undone." confirmLabel="Delete permanently" danger busy={delBusy} onClose={() => setConfirmDel(false)} onConfirm={() => void remove()} />
      )}

      {quoteModal && (
        <Modal title="Quotation details" onClose={() => setQuoteModal(false)} footer={<><button className="a-btn" onClick={() => setQuoteModal(false)}>Cancel</button><button className="a-btn teal" onClick={() => void saveQuoteFields()}>Save details</button></>}>
          <p className="a-hint">Record the quotation only once it has genuinely been prepared. “Quotation sent” status unlocks after a reference is saved here or when the quotation PDF is attached.</p>
          <div className="a-grid-2">
            <Field label="Quotation reference" optional><input className="a-input" value={q.quoteRef} onChange={(e) => setQ({ ...q, quoteRef: e.target.value })} placeholder="e.g. LP/QT/2026/014" /></Field>
            <Field label="Quotation date" optional><input className="a-input" type="date" value={q.quoteDate} onChange={(e) => setQ({ ...q, quoteDate: e.target.value })} /></Field>
            <Field label="Amount" optional><input className="a-input" type="number" min="0" step="0.01" value={q.quoteAmount} onChange={(e) => setQ({ ...q, quoteAmount: e.target.value })} /></Field>
            <Field label="Currency" optional><select className="a-select" value={q.quoteCurrency} onChange={(e) => setQ({ ...q, quoteCurrency: e.target.value })}>{["USD", "EUR", "GBP", "INR", "AED", "JPY", "CHF", "AUD", "CAD"].map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
          </div>
        </Modal>
      )}

      <style>{`@media (max-width: 1240px) { .a-case-grid { grid-template-columns: 1fr 1fr !important; } .a-case-grid > div:first-child { grid-column: 1 / -1; } } @media (max-width: 820px) { .a-case-grid { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
