"use client";

import React, { useMemo, useRef, useState } from "react";
import { Search, Upload, Copy, Trash2, Image as ImageIcon, FileText, X, CheckCircle2, CloudUpload, Link2, AlertTriangle } from "lucide-react";
import { api, useFetch, useDebounced, Badge, Empty, Spinner, useToast, ConfirmModal, Field, Modal, bytes, fmtDate, useCopy } from "@/components/admin/AdminUI";

type Asset = { id: number; name: string; original_name: string; url: string; provider: string; mime: string; size: number; alt: string; title: string; created_at: string; width: number | null; height: number | null };
type Data = { assets: Asset[]; counts: { total: number; pdfs: number; bytes: number }; canManage: boolean; provider: string };

export default function MediaPage() {
  const { toast } = useToast();
  const copy = useCopy();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [kind, setKind] = useState("");
  const [sel, setSel] = useState<Asset | null>(null);
  const [delTarget, setDelTarget] = useState<Asset | null>(null);
  const [deps, setDeps] = useState<string[] | null>(null);
  const [delBusy, setDelBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [edit, setEdit] = useState({ alt: "", title: "" });

  const url = useMemo(() => `/api/admin/media?${kind ? `kind=${kind}&` : ""}${dq ? `q=${encodeURIComponent(dq)}` : ""}`, [kind, dq]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  const openAsset = (a: Asset) => {
    setSel(a);
    setEdit({ alt: a.alt || "", title: a.title || "" });
    setDeps(null);
  };

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    setUploading(true);
    let okCount = 0;
    for (const f of list) {
      const form = new FormData();
      form.append("file", f);
      form.append("title", f.name);
      form.append("alt", "");
      const res = await api("/api/admin/media", { form });
      if (res.ok) okCount++;
      else toast(`${f.name}: ${res.error}`, "err");
    }
    setUploading(false);
    if (okCount) toast(`${okCount} file${okCount === 1 ? "" : "s"} uploaded to the ${data?.provider === "imagekit" ? "ImageKit" : "local"} library.`);
    void reload(true);
  };

  const saveMeta = async () => {
    if (!sel) return;
    const res = await api(`/api/admin/media/${sel.id}`, { method: "PATCH", body: { alt: edit.alt, title: edit.title } });
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Details saved.");
    const updated = { ...sel, alt: edit.alt, title: edit.title };
    setSel(updated);
    void reload(true);
  };

  const attemptDelete = async (a: Asset) => {
    setDelTarget(a);
    setDeps(null);
    const res = await api<{ dependencies: string[] }>(`/api/admin/media/${a.id}`);
    if (res.ok) setDeps(res.dependencies || []);
  };

  const doDelete = async (force: boolean) => {
    if (!delTarget) return;
    setDelBusy(true);
    const res = await api(`/api/admin/media/${delTarget.id}${force ? "?force=1" : ""}`, { method: "DELETE", body: {} });
    setDelBusy(false);
    if (!res.ok) {
      if ((res as unknown as { dependencies?: string[] }).dependencies) setDeps((res as unknown as { dependencies: string[] }).dependencies);
      toast(res.error, "err");
      return;
    }
    toast("Asset deleted.");
    setDelTarget(null);
    if (sel?.id === delTarget.id) setSel(null);
    void reload(true);
  };

  const isEmpty = !loading && data && (data.assets || []).length === 0;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Media Library</h1>
          <div className="a-sub">
            {data ? `${data.counts?.total ?? 0} assets · ${data.counts?.pdfs ?? 0} PDFs · ${bytes(data.counts?.bytes ?? 0)} stored. ` : ""}
            {data?.provider === "imagekit" ? "Stored on ImageKit (cloud)." : "Stored on the server's local media store — set ImageKit keys in the environment to switch to cloud delivery."}
          </div>
        </div>
        {data?.canManage && (
          <>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml,application/pdf" multiple hidden onChange={(e) => { if (e.target.files) void uploadFiles(e.target.files); e.target.value = ""; }} />
            <button className={`a-btn teal ${uploading ? "spin" : ""}`} disabled={uploading} onClick={() => fileRef.current?.click()}><Upload size={14} /> {uploading ? "Uploading…" : "Upload files"}</button>
          </>
        )}
      </div>

      <div className="a-card">
        <div className="a-toolbar">
          <div className="a-searchbox">
            <Search size={13.5} />
            <input placeholder="Search name, title, alt…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search media" />
          </div>
          <div className="a-row" style={{ gap: 2, background: "#f1f3f6", borderRadius: 6, padding: 2 }}>
            {[["", "All"], ["image", "Images"], ["pdf", "PDFs"]].map(([v, l]) => (
              <button key={v} className={`a-btn sm ${kind === v ? "" : "ghost"}`} style={kind === v ? { background: "#fff", boxShadow: "var(--a-shadow)" } : undefined} onClick={() => setKind(v)}>{l}</button>
            ))}
          </div>
          <span className="a-grow" />
          <span className="a-hint">Images up to 8 MB · PDFs up to 15 MB</span>
        </div>

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
        {loading && !data && <Spinner />}

        {data?.canManage && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files?.length) void uploadFiles(e.dataTransfer.files); }}
            style={{ margin: "14px 16px 0", border: `1.5px dashed ${dragOver ? "var(--a-accent)" : "var(--a-line)"}`, borderRadius: 9, padding: "16px 14px", textAlign: "center", color: dragOver ? "var(--a-accent-ink)" : "var(--a-faint)", background: dragOver ? "var(--a-accent-soft)" : "#fbfcfd", fontSize: 12.5, transition: "all 0.15s", cursor: "pointer" }}
            onClick={() => fileRef.current?.click()}
          >
            <CloudUpload size={20} style={{ margin: "0 auto 4px", display: "block" }} />
            Drag & drop images or PDFs here — or click to browse. Files are validated by type and size on the server.
          </div>
        )}

        {isEmpty && <Empty title={dq || kind ? "No assets match this filter" : "Your media library is empty"} sub={dq || kind ? "Try a different search." : "Upload images and PDFs to use across products, content and articles."} />}

        {data && !isEmpty && (
          <div className="a-media-grid">
            {data.assets.map((a) => (
              <div key={a.id} className={`a-media-card ${sel?.id === a.id ? "sel" : ""}`} onClick={() => openAsset(a)}>
                <div className="thumb">
                  {a.mime === "application/pdf" ? (
                    <span className="pdf"><FileText size={26} />PDF</span>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={a.url} alt={a.alt || a.title || a.name} loading="lazy" />
                  )}
                </div>
                <div className="cap"><b>{a.title || a.name}</b>{bytes(a.size)} · {new Date(a.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Asset detail drawer */}
      {sel && (
        <div className="a-modal-veil" onMouseDown={(e) => e.target === e.currentTarget && setSel(null)}>
          <div className="a-modal" style={{ maxWidth: 560 }} role="dialog" aria-label="Asset details">
            <div className="a-modal-head">
              <h3 className="a-trunc" style={{ maxWidth: 420 }}>{sel.title || sel.name}</h3>
              <button className="a-icobtn" onClick={() => setSel(null)} aria-label="Close"><X size={16} /></button>
            </div>
            <div className="a-modal-body">
              <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid var(--a-line)", background: "#eef1f4", display: "flex", alignItems: "center", justifyContent: "center", maxHeight: 280 }}>
                {sel.mime === "application/pdf" ? (
                  <div style={{ padding: 28, textAlign: "center" }}><FileText size={38} style={{ color: "var(--a-err)" }} /><div style={{ marginTop: 6, fontWeight: 700 }}>{sel.name}</div></div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={sel.url} alt={sel.alt || sel.title} style={{ maxWidth: "100%", maxHeight: 280, objectFit: "contain", display: "block" }} />
                )}
              </div>
              <div className="a-row" style={{ gap: 6 }}>
                <button className="a-btn sm" onClick={() => void copy(sel.url, "URL copied.")}><Copy size={12} /> Copy URL</button>
                <a className="a-btn sm" href={sel.url} target="_blank" rel="noreferrer"><Link2 size={12} /> Open</a>
                {data?.canManage && <button className="a-btn sm danger" onClick={() => { setDelTarget(sel); setDeps(null); void attemptDelete(sel); }}><Trash2 size={12} /> Delete</button>}
                <span className="a-grow" />
                <Badge tone={sel.provider === "imagekit" ? "teal" : "grey"} plain>{sel.provider === "imagekit" ? "ImageKit" : "Local"}</Badge>
              </div>
              <dl className="a-kv" style={{ gridTemplateColumns: "96px 1fr" }}>
                <dt>File</dt><dd className="a-trunc">{sel.original_name || sel.name}</dd>
                <dt>Type</dt><dd>{sel.mime}</dd>
                <dt>Size</dt><dd>{bytes(sel.size)}</dd>
                <dt>Uploaded</dt><dd>{fmtDate(sel.created_at)}</dd>
              </dl>
              {data?.canManage ? (
                <>
                  <Field label="Title"><input className="a-input" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
                  <Field label="Alt text" hint="Describe the image for accessibility and search engines."><textarea className="a-textarea" rows={2} value={edit.alt} onChange={(e) => setEdit({ ...edit, alt: e.target.value })} /></Field>
                  <div className="a-row"><button className="a-btn teal sm" onClick={() => void saveMeta()}><CheckCircle2 size={12} /> Save details</button></div>
                </>
              ) : (
                <div className="a-hint">Alt: {sel.alt || "—"}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm with dependency check */}
      {delTarget && (
        <Modal
          title="Delete this asset?"
          onClose={() => setDelTarget(null)}
          footer={
            <>
              <button className="a-btn" onClick={() => setDelTarget(null)} disabled={delBusy}>Cancel</button>
              {deps && deps.length > 0 ? (
                <button className={`a-btn danger solid ${delBusy ? "spin" : ""}`} disabled={delBusy} onClick={() => void doDelete(true)}>Delete anyway (breaks references)</button>
              ) : (
                <button className={`a-btn danger solid ${delBusy ? "spin" : ""}`} disabled={delBusy} onClick={() => void doDelete(false)}>Delete permanently</button>
              )}
            </>
          }
        >
          <div className="a-row" style={{ gap: 8 }}><ImageIcon size={16} /><b style={{ fontSize: 13.5 }}>{delTarget.title || delTarget.name}</b></div>
          {deps === null && <div className="a-hint">Checking where this asset is used…</div>}
          {deps && deps.length === 0 && <div className="a-hint">This asset is not referenced anywhere. Deleting removes it from storage permanently.</div>}
          {deps && deps.length > 0 && (
            <div style={{ background: "var(--a-warn-soft)", border: "1px solid #efdcb8", borderRadius: 8, padding: "10px 12px", fontSize: 12.5 }}>
              <div className="a-row" style={{ gap: 6, fontWeight: 700, color: "var(--a-warn)", marginBottom: 5 }}><AlertTriangle size={14} /> In use in {deps.length} place{deps.length === 1 ? "" : "s"}</div>
              <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>
                {deps.slice(0, 8).map((d, i) => <li key={i}>{d}</li>)}
                {deps.length > 8 && <li>…and {deps.length - 8} more</li>}
              </ul>
              <div className="a-mt8 a-mut">Replace the asset in those places first, or delete anyway — the public pages would then show a broken image.</div>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
