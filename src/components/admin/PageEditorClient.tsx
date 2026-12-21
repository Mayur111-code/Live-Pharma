"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Save, Send, Eye, RotateCcw, ExternalLink, Monitor, Smartphone, X, Info } from "lucide-react";
import { api, Badge, Field, Spinner, useToast, ConfirmModal, Switch, fmtDate } from "@/components/admin/AdminUI";
import BlockEditor, { type Block } from "@/components/admin/PageBuilder";

type PageDetail = {
  id: number; slug: string; title: string; status: string; has_draft: boolean; published_at: string | null; updated_at: string;
  blocks_draft: Block[]; blocks_published: Block[];
  metaTitle: string; metaDescription: string; canonical: string; ogTitle: string; ogDescription: string; ogImage: string; noindex: boolean;
};

export default function PageEditor({ id }: { id: number }) {
  const { toast } = useToast();
  const [page, setPage] = useState<PageDetail | null>(null);
  const [title, setTitle] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [meta, setMeta] = useState({ metaTitle: "", metaDescription: "", canonical: "", ogTitle: "", ogDescription: "", ogImage: "", noindex: false });
  const [canManage, setCanManage] = useState(true);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    const res = await api<{ page: PageDetail; canManage: boolean }>(`/api/admin/pages?id=${id}`);
    if (!res.ok) { setNotFound(true); setLoading(false); return; }
    const p = (res as unknown as { page: PageDetail }).page;
    setPage(p);
    setTitle(p.title);
    setBlocks(p.blocks_draft || []);
    setMeta({ metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "", canonical: p.canonical || "", ogTitle: p.ogTitle || "", ogDescription: p.ogDescription || "", ogImage: p.ogImage || "", noindex: p.noindex });
    setCanManage((res as unknown as { canManage: boolean }).canManage);
    setDirty(false);
    setLoading(false);
  };

  useEffect(() => { void load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async (silent = false): Promise<boolean> => {
    if (title.trim().length < 2) { toast("Page title is required.", "err"); return false; }
    setSaving(true);
    const res = await api(`/api/admin/pages/${id}`, { method: "PUT", body: { title, blocks, ...meta } });
    setSaving(false);
    if (!res.ok) { toast(res.error, "err"); return false; }
    setDirty(false);
    if (!silent) toast("Draft saved.");
    await load(true);
    return true;
  };

  const publish = async () => {
    if (dirty) { const ok = await save(true); if (!ok) return; }
    setPublishing(true);
    const res = await api<{ url: string }>(`/api/admin/pages/${id}/publish`, { method: "POST", body: {} });
    setPublishing(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Page published — it is now live on the public site.");
    await load(true);
  };

  const unpublish = async () => {
    setPublishing(true);
    const res = await api(`/api/admin/pages/${id}/revert?unpublish=1`, { method: "POST", body: {} });
    setPublishing(false);
    setConfirmUnpublish(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Page unpublished — it is hidden from the site.");
    await load(true);
  };

  const discard = async () => {
    setPublishing(true);
    const res = await api(`/api/admin/pages/${id}/revert`, { method: "POST", body: {} });
    setPublishing(false);
    setConfirmDiscard(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Unpublished changes discarded — draft reset to the live version.");
    await load(true);
  };

  if (loading) return <div className="a-card"><Spinner label="Loading page…" /></div>;
  if (notFound || !page) return <div className="a-card a-card-pad"><b>Page not found.</b><div className="a-mt12"><Link href="/admin/pages" className="a-btn"><ArrowLeft size={14} /> Back to pages</Link></div></div>;

  const isPublished = page.status === "published";

  return (
    <>
      <div className="a-page-head">
        <div>
          <Link href="/admin/pages" className="a-btn ghost sm" style={{ marginLeft: -8, marginBottom: 6 }}><ArrowLeft size={13} /> Pages & Navigation</Link>
          <h1 className="a-title" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {title || "Untitled page"}
            <Badge tone={isPublished ? "green" : "grey"}>{page.status}</Badge>
            {page.has_draft && <Badge tone="amber">Unpublished changes</Badge>}
          </h1>
          <div className="a-sub">Public URL <span className="a-tnum">/p/{page.slug}</span>{page.published_at ? ` · published ${fmtDate(page.published_at, false)}` : ""}</div>
        </div>
        <div className="a-row">
          {isPublished && <a className="a-btn" href={`/p/${page.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View live</a>}
          <button className="a-btn" onClick={() => setPreview(true)}><Eye size={14} /> Preview draft</button>
          {canManage && (
            <>
              {page.has_draft && <button className="a-btn" onClick={() => setConfirmDiscard(true)}><RotateCcw size={14} /> Discard draft</button>}
              <button className={`a-btn ${saving ? "spin" : ""}`} onClick={() => void save()} disabled={saving}><Save size={14} /> Save draft</button>
              <button className={`a-btn teal ${publishing ? "spin" : ""}`} onClick={() => void publish()} disabled={publishing}><Send size={14} /> {isPublished ? "Publish changes" : "Publish"}</button>
              {isPublished && <button className="a-btn danger" onClick={() => setConfirmUnpublish(true)}>Unpublish</button>}
            </>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 16, alignItems: "start" }} className="a-pe-grid">
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Page</h3><span className="hint">Structured sections only — no raw HTML for safety</span></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="Page title"><input className="a-input" value={title} disabled={!canManage} onChange={(e) => { setTitle(e.target.value); setDirty(true); }} /></Field>
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-head"><h3>Content sections</h3><span className="hint">{blocks.length} block{blocks.length === 1 ? "" : "s"}</span></div>
            <div className="a-card-pad">
              {canManage ? <BlockEditor blocks={blocks} onChange={(b) => { setBlocks(b); setDirty(true); }} /> : <div className="a-mut">Your role can view this page but not edit it.</div>}
            </div>
          </div>
        </div>

        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>SEO & sharing</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 12 }}>
              <Field label="Meta title" optional><input className="a-input sm" value={meta.metaTitle} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, metaTitle: e.target.value }); setDirty(true); }} /></Field>
              <Field label="Meta description" optional><textarea className="a-textarea" rows={3} value={meta.metaDescription} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, metaDescription: e.target.value }); setDirty(true); }} /></Field>
              <Field label="Canonical URL" optional><input className="a-input sm" value={meta.canonical} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, canonical: e.target.value }); setDirty(true); }} /></Field>
              <Field label="OG title" optional><input className="a-input sm" value={meta.ogTitle} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, ogTitle: e.target.value }); setDirty(true); }} /></Field>
              <Field label="OG description" optional><textarea className="a-textarea" rows={2} value={meta.ogDescription} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, ogDescription: e.target.value }); setDirty(true); }} /></Field>
              <Field label="OG image URL" optional><input className="a-input sm" value={meta.ogImage} disabled={!canManage} onChange={(e) => { setMeta({ ...meta, ogImage: e.target.value }); setDirty(true); }} /></Field>
              <div className="a-row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div className="a-label">Search engine visibility</div>
                  <div className="a-hint">{meta.noindex ? "Hidden from search engines (noindex)" : "Indexable by search engines"}</div>
                </div>
                <Switch on={!meta.noindex} onChange={(v) => { setMeta({ ...meta, noindex: !v }); setDirty(true); }} label="Indexable" />
              </div>
            </div>
          </div>
          <div className="a-card a-card-pad" style={{ fontSize: 12.5 }}>
            <div className="a-row" style={{ gap: 6, marginBottom: 6 }}><Info size={14} style={{ color: "var(--a-info)" }} /><b>How publishing works</b></div>
            <div className="a-mut" style={{ lineHeight: 1.6 }}>
              “Save draft” updates only the draft version. “Publish” copies the draft to the live page and refreshes it and the sitemap. Draft changes never leak to the public site, and unpublished pages return a 404.
            </div>
          </div>
        </div>
      </div>

      {preview && (
        <div className="a-modal-veil" onMouseDown={(e) => e.target === e.currentTarget && setPreview(false)}>
          <div className="a-modal" style={{ maxWidth: 1000, width: "100%" }}>
            <div className="a-modal-head">
              <div>
                <h3>Draft preview — {title}</h3>
                <div className="a-sub">Exactly how the unpublished draft content renders.</div>
              </div>
              <div className="a-row">
                <button className={`a-btn sm ${previewMode === "desktop" ? "primary" : ""}`} onClick={() => setPreviewMode("desktop")}><Monitor size={13} /> Desktop</button>
                <button className={`a-btn sm ${previewMode === "mobile" ? "primary" : ""}`} onClick={() => setPreviewMode("mobile")}><Smartphone size={13} /> Mobile</button>
                <button className="a-icobtn" onClick={() => setPreview(false)} aria-label="Close"><X size={16} /></button>
              </div>
            </div>
            <div style={{ padding: "0 18px 18px" }}>
              <div style={{ background: "#f4f5f7", borderRadius: 8, padding: previewMode === "mobile" ? "14px 0" : 14, display: "flex", justifyContent: "center" }}>
                <div style={{ width: previewMode === "mobile" ? 375 : "100%", background: "#fff", borderRadius: 6, border: "1px solid var(--a-line)", overflow: "hidden" }}>
                  <BlockPreview blocks={blocks} title={title} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmUnpublish && <ConfirmModal title="Unpublish this page?" body={<>The page at <code>/p/{page.slug}</code> will return a “not found” response until published again. The draft content is preserved.</>} confirmLabel="Unpublish page" danger busy={publishing} onClose={() => setConfirmUnpublish(false)} onConfirm={() => void unpublish()} />}
      {confirmDiscard && <ConfirmModal title="Discard unpublished changes?" body="The draft will be reset to the currently published version. Anything saved only to the draft is lost." confirmLabel="Discard draft changes" danger busy={publishing} onClose={() => setConfirmDiscard(false)} onConfirm={() => void discard()} />}
      <style>{`@media (max-width: 1024px) { .a-pe-grid { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}

function BlockPreview({ blocks, title }: { blocks: Block[]; title: string }) {
  return (
    <div>
      <div style={{ background: "#0d2532", color: "#fff", padding: "22px 22px 20px" }}>
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8ba0ad" }}>Live Pharma</div>
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", marginTop: 6, lineHeight: 1.1 }}>{title}</div>
      </div>
      <div style={{ padding: "22px 22px 26px", display: "flex", flexDirection: "column", gap: 14 }}>
        {blocks.length === 0 && <div style={{ color: "#8b97a3", fontStyle: "italic", fontSize: 14 }}>No sections yet — add blocks on the left, then preview again.</div>}
        {blocks.map((b) => {
          switch (b.type) {
            case "heading": {
              const size = b.level === 1 ? 28 : b.level === 2 ? 22 : 17;
              return <div key={b.id} style={{ fontSize: size, fontWeight: 750, letterSpacing: "-0.015em", lineHeight: 1.12, color: "#101d28", marginTop: 6 }}>{b.text || <span style={{ color: "#b9c4cd" }}>[Heading]</span>}</div>;
            }
            case "paragraph":
              return <div key={b.id} style={{ fontSize: 14, lineHeight: 1.7, color: "#33475a", whiteSpace: "pre-line", maxWidth: 560 }}>{b.text || <span style={{ color: "#b9c4cd" }}>[Paragraph]</span>}</div>;
            case "imageText":
              return (
                <div key={b.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "center", borderTop: "1px solid #e3e7ec", paddingTop: 14 }}>
                  <div style={{ order: b.layout === "left" ? 2 : 1 }}>
                    {b.title && <div style={{ fontSize: 18, fontWeight: 750, color: "#101d28" }}>{b.title}</div>}
                    <div style={{ fontSize: 13.5, lineHeight: 1.65, color: "#33475a", whiteSpace: "pre-line", marginTop: 6 }}>{b.text}</div>
                  </div>
                  <div style={{ order: b.layout === "left" ? 1 : 2, aspectRatio: "4/3", background: "#eef1f4", borderRadius: 4, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", color: "#8b97a3", fontSize: 11 }}>
                    {b.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={b.image} alt={b.imageAlt} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "Image"}
                  </div>
                </div>
              );
            case "list":
              return (
                <div key={b.id} style={{ borderTop: "1px solid #e3e7ec", paddingTop: 12 }}>
                  {b.title && <div style={{ fontSize: 17, fontWeight: 750, marginBottom: 5 }}>{b.title}</div>}
                  {b.items.map((it, i) => <div key={i} style={{ display: "flex", gap: 10, fontSize: 13.5, color: "#33475a", padding: "5px 0", borderTop: i ? "1px solid #edf0f3" : "none" }}><span style={{ fontSize: 10, fontWeight: 800, color: "#0e7d79", marginTop: 3 }}>{String(i + 1).padStart(2, "0")}</span>{it || "…"}</div>)}
                </div>
              );
            case "cards":
              return (
                <div key={b.id} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                  {b.items.map((c, i) => (
                    <div key={i} style={{ border: "1px solid #e3e7ec", borderRadius: 4, padding: 12 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: "#0e7d79" }}>{String(i + 1).padStart(2, "0")}</div>
                      <div style={{ fontSize: 15, fontWeight: 750, marginTop: 4 }}>{c.title || "Card"}</div>
                      <div style={{ fontSize: 12.5, color: "#61717f", marginTop: 4, lineHeight: 1.55 }}>{c.text}</div>
                    </div>
                  ))}
                </div>
              );
            case "quote":
              return <div key={b.id} style={{ borderLeft: "2px solid #0e7d79", background: "rgba(14,125,121,0.06)", padding: "12px 16px", fontStyle: "italic", fontSize: 16, color: "#101d28", fontFamily: "Georgia, serif" }}>“{b.text || "…"}”</div>;
            case "cta":
              return (
                <div key={b.id} style={{ background: "#0d2532", color: "#fff", borderRadius: 4, padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 750 }}>{b.title || "Call to action"}</div>
                    <div style={{ fontSize: 12.5, opacity: 0.75, marginTop: 2 }}>{b.text}</div>
                  </div>
                  <span style={{ background: "#0e7d79", color: "#fff", fontSize: 12, fontWeight: 700, padding: "8px 12px", borderRadius: 4, whiteSpace: "nowrap" }}>{b.label}</span>
                </div>
              );
            case "faq":
              return (
                <div key={b.id} style={{ borderTop: "1px solid #e3e7ec" }}>
                  {b.items.map((f, i) => (
                    <div key={i} style={{ padding: "9px 0", borderBottom: "1px solid #edf0f3" }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#101d28" }}>{f.q || "Question"}</div>
                      <div style={{ fontSize: 13, color: "#61717f", marginTop: 3, lineHeight: 1.6 }}>{f.a}</div>
                    </div>
                  ))}
                </div>
              );
          }
        })}
      </div>
    </div>
  );
}
