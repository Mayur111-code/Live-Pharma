"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Trash2, ExternalLink, Plus, X, ImagePlus, ArrowUp, ArrowDown, Info } from "lucide-react";
import { api, Field, Badge, ConfirmModal, useToast, Spinner, POST_STATUS_BADGE } from "@/components/admin/AdminUI";

type Section = { heading: string; body: string };
type PostData = {
  id?: number; slug?: string; title: string; excerpt: string; category: string; tags: string[]; author: string;
  coverImage: string; coverAlt: string; intro: string; sections: Section[]; takeaway: string; readTime: string;
  status: string; scheduledFor: string; metaTitle: string; metaDescription: string; ogImage: string;
};

const BLANK: PostData = {
  title: "", excerpt: "", category: "Buyer's Guide", tags: [], author: "LIVE PHARMA Desk", coverImage: "", coverAlt: "",
  intro: "", sections: [{ heading: "", body: "" }], takeaway: "", readTime: "5 min read", status: "draft", scheduledFor: "",
  metaTitle: "", metaDescription: "", ogImage: "",
};

export default function BlogForm({ id }: { id?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const isNew = !id;
  const [loaded, setLoaded] = useState(isNew);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [p, setP] = useState<PostData>(BLANK);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [err, setErr] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof PostData>(k: K, v: PostData[K]) => { setP((s) => ({ ...s, [k]: v })); setDirty(true); };

  useEffect(() => {
    if (isNew) return;
    (async () => {
      const res = await api<{ post: PostData }>(`/api/admin/blog/${id}`);
      if (!res.ok) { setLoadErr(res.error); setLoaded(true); return; }
      const post = res.post;
      setP({ ...BLANK, ...post, sections: post.sections?.length ? post.sections : [{ heading: "", body: "" }], scheduledFor: post.scheduledFor ? String(post.scheduledFor).slice(0, 16) : "" });
      setLoaded(true);
    })();
  }, [id, isNew]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async (statusOverride?: string) => {
    setErr("");
    if (p.title.trim().length < 3) { setErr("A title is required."); return; }
    if (p.sections.some((s) => !s.heading.trim() && !s.body.trim())) { setErr("Every section needs a heading and body — or remove the empty section."); return; }
    const payload = { ...p, status: statusOverride || p.status, scheduledFor: (statusOverride || p.status) === "scheduled" ? p.scheduledFor : "" };
    if (payload.status === "scheduled" && !payload.scheduledFor) { setErr("Pick the date and time for a scheduled article."); return; }
    setSaving(true);
    const res = isNew
      ? await api<{ id: number; slug: string }>("/api/admin/blog", { body: payload })
      : await api(`/api/admin/blog/${id}`, { method: "PUT", body: payload });
    setSaving(false);
    if (!res.ok) { setErr(res.error); toast(res.error, "err"); return; }
    setDirty(false);
    toast(`Article ${payload.status === "published" ? "published" : payload.status === "scheduled" ? "scheduled" : "saved as draft"}.`);
    if (isNew) router.replace(`/admin/blog/${(res as unknown as { id: number }).id}`);
    else { const fresh = await api<{ post: PostData }>(`/api/admin/blog/${id}`); if (fresh.ok) setP({ ...BLANK, ...fresh.post, scheduledFor: fresh.post.scheduledFor ? String(fresh.post.scheduledFor).slice(0, 16) : "" }); }
  };

  const uploadCover = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("title", p.title || file.name);
    form.append("alt", p.coverAlt || "");
    const res = await api<{ url: string }>("/api/admin/media", { form });
    setUploading(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    set("coverImage", (res as unknown as { url: string }).url);
  };

  const remove = async () => {
    setDelBusy(true);
    const res = await api(`/api/admin/blog/${id}`, { method: "DELETE", body: {} });
    setDelBusy(false);
    setConfirmDel(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Article deleted.");
    router.push("/admin/blog");
  };

  const addTag = () => {
    const t = tagDraft.trim();
    if (!t) return;
    if (!p.tags.includes(t)) set("tags", [...p.tags, t]);
    setTagDraft("");
  };

  if (!loaded) return <div className="a-card"><Spinner label="Loading article…" /></div>;
  if (loadErr) return <div className="a-card a-card-pad"><b>Could not load this article.</b> <span className="a-mut">{loadErr}</span><div className="a-mt12"><Link href="/admin/blog" className="a-btn"><ArrowLeft size={14} /> Back to articles</Link></div></div>;

  return (
    <>
      <div className="a-page-head">
        <div>
          <Link href="/admin/blog" className="a-btn ghost sm" style={{ marginLeft: -8, marginBottom: 6 }}><ArrowLeft size={13} /> Blog / News</Link>
          <h1 className="a-title">{isNew ? "New article" : p.title || "Edit article"}</h1>
          <div className="a-sub">{isNew ? "Drafts stay hidden from the public site until published." : <>Slug <span className="a-tnum">/resources/{p.slug}</span></>}</div>
        </div>
        <div className="a-row">
          {!isNew && p.status === "published" && <a className="a-btn" href={`/resources/${p.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View live</a>}
          {!isNew && <button className="a-btn danger" onClick={() => setConfirmDel(true)}><Trash2 size={14} /> Delete</button>}
          {(p.status === "draft" || p.status === "scheduled") && (
            <button className={`a-btn ${saving ? "spin" : ""}`} onClick={() => void save(p.status === "scheduled" ? "scheduled" : "draft")} disabled={saving}>{p.status === "scheduled" ? "Save schedule" : "Save draft"}</button>
          )}
          {p.status === "published" && <button className={`a-btn ${saving ? "spin" : ""}`} onClick={() => void save("draft")} disabled={saving}>Unpublish to draft</button>}
          <button className={`a-btn teal ${saving ? "spin" : ""}`} onClick={() => void save(p.status === "published" ? "published" : "published")} disabled={saving}><Save size={14} /> {p.status === "published" ? "Save changes" : "Publish now"}</button>
        </div>
      </div>

      {err && <div className="a-card a-card-pad a-mb12" style={{ borderColor: "#efc8c4", background: "var(--a-err-soft)", color: "var(--a-err)", fontWeight: 600 }}>{err}</div>}
      {p.status === "scheduled" && <div className="a-card a-card-pad a-mb12" style={{ background: "var(--a-info-soft)", borderColor: "#c9daf2", fontSize: 12.5 }}><Info size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} /> Scheduled for <b>{p.scheduledFor ? fmtLocal(p.scheduledFor) : "—"}</b>. It appears automatically on the public site at that time.</div>}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 16, alignItems: "start" }} className="a-blog-grid">
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Article</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="Title"><input className="a-input" value={p.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. How to read a Certificate of Analysis" /></Field>
              <Field label="Excerpt" optional hint="One or two lines shown in listings and share previews."><textarea className="a-textarea" rows={2} value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></Field>
              <Field label="Intro" optional hint="Lead paragraph under the article title."><textarea className="a-textarea" rows={3} value={p.intro} onChange={(e) => set("intro", e.target.value)} /></Field>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Body sections</h3><span className="hint">Plain text — line breaks preserved, no raw HTML</span></div>
            <div className="a-card-pad a-col" style={{ gap: 11 }}>
              {p.sections.map((s, i) => (
                <div key={i} style={{ border: "1px solid var(--a-line)", borderRadius: 8, padding: "11px 12px", background: "#fbfcfd" }}>
                  <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
                    <span className="a-eyebrow">Section {String(i + 1).padStart(2, "0")}</span>
                    <div className="a-row" style={{ gap: 2 }}>
                      <button type="button" className="a-icobtn" disabled={i === 0} onClick={() => { const n = [...p.sections]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; set("sections", n); }} aria-label="Move up"><ArrowUp size={13} /></button>
                      <button type="button" className="a-icobtn" disabled={i === p.sections.length - 1} onClick={() => { const n = [...p.sections]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; set("sections", n); }} aria-label="Move down"><ArrowDown size={13} /></button>
                      <button type="button" className="a-icobtn" onClick={() => set("sections", p.sections.filter((_, j) => j !== i))} aria-label="Remove section"><X size={13} /></button>
                    </div>
                  </div>
                  <div className="a-col" style={{ gap: 8 }}>
                    <input className="a-input" placeholder="Section heading" value={s.heading} onChange={(e) => { const n = [...p.sections]; n[i] = { ...n[i], heading: e.target.value }; set("sections", n); }} />
                    <textarea className="a-textarea" rows={4} placeholder="Section body…" value={s.body} onChange={(e) => { const n = [...p.sections]; n[i] = { ...n[i], body: e.target.value }; set("sections", n); }} />
                  </div>
                </div>
              ))}
              <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => set("sections", [...p.sections, { heading: "", body: "" }])}><Plus size={12} /> Add section</button>
              <Field label="Takeaway" optional hint="Shown as a highlighted pull-quote at the end of the article."><textarea className="a-textarea" rows={2} value={p.takeaway} onChange={(e) => set("takeaway", e.target.value)} /></Field>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>SEO</h3><span className="hint">Optional — falls back to the title and excerpt</span></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="Meta title" optional><input className="a-input" value={p.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} /></Field>
              <Field label="Meta description" optional><textarea className="a-textarea" rows={2} value={p.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} /></Field>
            </div>
          </div>
        </div>

        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Publishing</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 12 }}>
              <Field label="Status">
                <select className="a-select" value={p.status} onChange={(e) => set("status", e.target.value)}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </Field>
              {p.status === "scheduled" && (
                <Field label="Go live at" hint="Local time. The article appears on the public site once this moment passes.">
                  <input className="a-input" type="datetime-local" value={p.scheduledFor} onChange={(e) => set("scheduledFor", e.target.value)} />
                </Field>
              )}
              <div className="a-row" style={{ gap: 6 }}>Current: <Badge tone={POST_STATUS_BADGE[p.status] || "grey"}>{p.status}</Badge></div>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Cover image</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 10 }}>
              <div style={{ aspectRatio: "16/10", borderRadius: 7, overflow: "hidden", background: "#eef1f4", border: "1px solid var(--a-line)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {p.coverImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={p.coverImage} alt={p.coverAlt || p.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : <span className="a-faint" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 11.5 }}><ImagePlus size={20} /> No cover yet</span>}
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadCover(f); e.target.value = ""; }} />
              <button type="button" className={`a-btn sm ${uploading ? "spin" : ""}`} disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? "Uploading…" : p.coverImage ? "Replace cover" : "Upload cover"}</button>
              <Field label="Or paste an image URL" optional><input className="a-input sm" value={p.coverImage} onChange={(e) => set("coverImage", e.target.value)} /></Field>
              <Field label="Cover alt text" optional><input className="a-input sm" value={p.coverAlt} onChange={(e) => set("coverAlt", e.target.value)} /></Field>
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Meta</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 12 }}>
              <Field label="Category"><input className="a-input" value={p.category} onChange={(e) => set("category", e.target.value)} list="blog-cats" /><datalist id="blog-cats">{["Buyer's Guide", "Quality", "Sourcing", "Logistics", "Compliance"].map((c) => <option key={c} value={c} />)}</datalist></Field>
              <Field label="Author"><input className="a-input" value={p.author} onChange={(e) => set("author", e.target.value)} /></Field>
              <Field label="Read time" optional><input className="a-input" value={p.readTime} onChange={(e) => set("readTime", e.target.value)} placeholder="e.g. 6 min read" /></Field>
              <div className="a-field">
                <span className="a-label">Tags</span>
                <div className="a-row" style={{ gap: 5 }}>
                  <input className="a-input sm" value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder="Add a tag…" />
                  <button type="button" className="a-btn sm" onClick={addTag}><Plus size={12} /></button>
                </div>
                {p.tags.length > 0 && (
                  <div className="a-row" style={{ gap: 5, marginTop: 2 }}>
                    {p.tags.map((t) => <span key={t} className="a-badge grey plain" style={{ textTransform: "none", fontSize: 11.5, fontWeight: 600 }}>{t}<button type="button" className="a-icobtn" style={{ width: 14, height: 14 }} onClick={() => set("tags", p.tags.filter((x) => x !== t))} aria-label={`Remove tag ${t}`}><X size={10} /></button></span>)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirmDel && <ConfirmModal title="Delete this article?" body="It will be removed from the site, the Resources listing and the sitemap permanently." confirmLabel="Delete article" danger busy={delBusy} onClose={() => setConfirmDel(false)} onConfirm={() => void remove()} />}
      <style>{`@media (max-width: 1024px) { .a-blog-grid { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}

function fmtLocal(dt: string) {
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return dt;
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
