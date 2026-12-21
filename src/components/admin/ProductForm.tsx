"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Trash2, ExternalLink, ImagePlus, X, Plus, Info, Star } from "lucide-react";
import { api, Field, Badge, ConfirmModal, useToast, Spinner, PRODUCT_STATUS_BADGE, Switch } from "@/components/admin/AdminUI";

type Category = { slug: string; display: string; name?: string; active?: number };

type ProductData = {
  id: string;
  name: string;
  code: string;
  category: string;
  family: string;
  meta: string;
  descriptors: string[];
  summary: string;
  body: string;
  grade: string;
  applications: string[];
  documents: { label?: string; url?: string }[];
  image: string;
  imageAlt: string;
  gallery: string[];
  related: string[];
  seoTitle: string;
  seoDescription: string;
  canonical: string;
  status: string;
  featured: boolean;
  sort: number;
};

const BLANK: ProductData = {
  id: "", name: "", code: "", category: "", family: "", meta: "", descriptors: [], summary: "", body: "", grade: "",
  applications: [], documents: [], image: "", imageAlt: "", gallery: [], related: [], seoTitle: "", seoDescription: "", canonical: "",
  status: "draft", featured: false, sort: 0,
};

function ListInput({ value, onChange, placeholder, hint }: { value: string[]; onChange: (v: string[]) => void; placeholder: string; hint?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...value, v]);
    setDraft("");
  };
  return (
    <div className="a-field">
      <div className="a-row" style={{ gap: 6 }}>
        <input className="a-input" value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" className="a-btn" onClick={add} disabled={!draft.trim()}><Plus size={13} /> Add</button>
      </div>
      {value.length > 0 && (
        <div className="a-row" style={{ gap: 6, marginTop: 2 }}>
          {value.map((v, i) => (
            <span key={i} className="a-badge grey plain" style={{ height: 24, padding: "0 4px 0 8px", textTransform: "none", fontSize: 12, fontWeight: 600, gap: 3 }}>
              {v}
              <button type="button" className="a-icobtn" style={{ width: 16, height: 16 }} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove ${v}`}><X size={11} /></button>
            </span>
          ))}
        </div>
      )}
      {hint && <span className="a-hint">{hint}</span>}
    </div>
  );
}

export default function ProductForm({ id }: { id?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const isNew = !id;
  const [loaded, setLoaded] = useState(isNew);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [p, setP] = useState<ProductData>(BLANK);
  const [cats, setCats] = useState<Category[]>([]);
  const [canManage, setCanManage] = useState(true);
  const [refs, setRefs] = useState<{ enquiries: number; quotes: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [err, setErr] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof ProductData>(k: K, v: ProductData[K]) => { setP((s) => ({ ...s, [k]: v })); setDirty(true); };

  useEffect(() => {
    (async () => {
      if (isNew) {
        // need categories
        const res = await api<{ categories: Category[] }>("/api/admin/categories");
        if (res.ok) { setCats(res.categories || []); if (!p.category && res.categories?.length) setP((s) => ({ ...s, category: res.categories[0].slug })); }
        setLoaded(true);
        return;
      }
      const res = await api<{ product: ProductData; categories: Category[]; refs: { enquiries: number; quotes: number }; canManage: boolean }>(`/api/admin/products/${encodeURIComponent(id!)}`);
      if (!res.ok) { setLoadErr(res.error); setLoaded(true); return; }
      setP({ ...BLANK, ...res.product, documents: Array.isArray(res.product.documents) ? res.product.documents : [] });
      setCats(res.categories || []);
      setRefs(res.refs);
      setCanManage(res.canManage);
      setLoaded(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const payload = useMemo(() => ({ ...p, id: isNew ? undefined : id }), [p, isNew, id]);

  const save = async (quiet = false) => {
    setErr("");
    if (p.name.trim().length < 2) { setErr("Product name is required."); return; }
    if (!p.category) { setErr("Choose a category."); return; }
    setSaving(true);
    const res = isNew
      ? await api<{ id: string }>("/api/admin/products", { body: { ...payload, category: p.category } })
      : await api(`/api/admin/products/${encodeURIComponent(id!)}`, { method: "PUT", body: payload });
    setSaving(false);
    if (!res.ok) { setErr(res.error); if (!quiet) toast(res.error, "err"); return; }
    setDirty(false);
    if (!quiet) toast(isNew ? "Product created." : "Changes saved.");
    if (isNew) router.replace(`/admin/products/${encodeURIComponent((res as unknown as { id: string }).id)}`);
    else void refreshAfterSave();
  };

  const refreshAfterSave = async () => {
    if (!id) return;
    const res = await api<{ product: ProductData }>(`/api/admin/products/${encodeURIComponent(id)}`);
    if (res.ok) setP({ ...BLANK, ...res.product, documents: Array.isArray(res.product.documents) ? res.product.documents : [] });
  };

  const uploadImage = async (file: File, kind: "main" | "gallery") => {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("alt", "");
    form.append("title", p.name || file.name);
    const res = await api<{ url: string }>("/api/admin/media", { form });
    setUploading(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    if (kind === "main") set("image", (res as unknown as { url: string }).url);
    else set("gallery", [...p.gallery, (res as unknown as { url: string }).url]);
  };

  const remove = async () => {
    setDelBusy(true);
    const res = await api<{ deleted?: boolean; archived?: boolean; message?: string }>(`/api/admin/products/${encodeURIComponent(id!)}`, { method: "DELETE" });
    setDelBusy(false);
    setConfirmDel(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    if (res.archived) { toast(res.message || "Product archived."); router.push("/admin/products"); return; }
    toast("Product deleted.");
    router.push("/admin/products");
  };

  if (!loaded) return <div className="a-card"><Spinner label="Loading product…" /></div>;
  if (loadErr) return (
    <div className="a-card a-card-pad">
      <b>Could not load this product.</b> <span className="a-mut">{loadErr}</span>
      <div className="a-mt12"><Link href="/admin/products" className="a-btn"><ArrowLeft size={14} /> Back to products</Link></div>
    </div>
  );

  const ro = !canManage;

  return (
    <>
      <div className="a-page-head">
        <div>
          <Link href="/admin/products" className="a-btn ghost sm" style={{ marginLeft: -8, marginBottom: 6 }}><ArrowLeft size={13} /> Products</Link>
          <h1 className="a-title">{isNew ? "New product" : p.name || "Edit product"}</h1>
          <div className="a-sub">{isNew ? "Create a catalogue entry. Drafts are hidden from the public site until published." : <>ID <span className="a-tnum">{p.id}</span> · last saved {dirty ? "—" : "just now"}</>}</div>
        </div>
        <div className="a-row">
          {!isNew && p.status === "published" && (
            <a className="a-btn" href={`/products?category=${p.category}#${p.id}`} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View on site</a>
          )}
          {!ro && (
            <>
              {!isNew && <button className="a-btn danger" onClick={() => setConfirmDel(true)}><Trash2 size={14} /> Delete</button>}
              <button className={`a-btn teal ${saving ? "spin" : ""}`} disabled={saving} onClick={() => void save()}><Save size={14} /> {isNew ? "Create product" : "Save changes"}</button>
            </>
          )}
        </div>
      </div>

      {err && <div className="a-card a-card-pad a-mb12" style={{ borderColor: "#efc8c4", background: "var(--a-err-soft)", color: "var(--a-err)", fontWeight: 600 }}>{err}</div>}
      {ro && <div className="a-card a-card-pad a-mb12" style={{ background: "var(--a-info-soft)", borderColor: "#c9daf2", fontSize: 12.5 }}><Info size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} /> Your role can view products but not edit them.</div>}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 16, alignItems: "start" }} className="a-prod-grid">
        <div className="a-col" style={{ gap: 16 }}>
          {/* Identity */}
          <div className="a-card">
            <div className="a-card-head"><h3>Identity</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="Product name">
                <input className="a-input" value={p.name} disabled={ro} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Paracetamol IP" />
              </Field>
              <div className="a-grid-2">
                <Field label="Category">
                  <select className="a-select" value={p.category} disabled={ro} onChange={(e) => set("category", e.target.value)}>
                    <option value="" disabled>Choose a category</option>
                    {cats.map((c) => <option key={c.slug} value={c.slug}>{c.display || c.name}</option>)}
                  </select>
                </Field>
                <Field label="Family / group" optional hint="e.g. Analgesics, Antibiotics — shown as a small label on the product row.">
                  <input className="a-input" value={p.family} disabled={ro} onChange={(e) => set("family", e.target.value)} placeholder="e.g. Analgesics" />
                </Field>
              </div>
              <div className="a-grid-2">
                <Field label="Product code" optional hint="Internal catalogue code, shown under the name.">
                  <input className="a-input" value={p.code} disabled={ro} onChange={(e) => set("code", e.target.value)} />
                </Field>
                <Field label="Meta label" optional hint="Short qualifier shown beside the name, e.g. “API · IP/BP/USP”.">
                  <input className="a-input" value={p.meta} disabled={ro} onChange={(e) => set("meta", e.target.value)} />
                </Field>
              </div>
              <Field label="Descriptors" optional hint="Keywords buyers search by. Press Enter to add each one.">
                <ListInput value={p.descriptors} onChange={(v) => set("descriptors", v)} placeholder="e.g. analgesic, antipyretic" />
              </Field>
            </div>
          </div>

          {/* Detail */}
          <div className="a-card">
            <div className="a-card-head"><h3>Description & detail</h3><span className="hint">Only publish what is confirmed — never invent specifications or claims</span></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="Summary" optional hint="One or two lines shown in listings.">
                <textarea className="a-textarea" rows={2} value={p.summary} disabled={ro} onChange={(e) => set("summary", e.target.value)} />
              </Field>
              <Field label="Full description" optional hint="Shown on the product detail view. Plain text; line breaks are preserved.">
                <textarea className="a-textarea" rows={6} value={p.body} disabled={ro} onChange={(e) => set("body", e.target.value)} />
              </Field>
              <div className="a-grid-2">
                <Field label="Grade / specification" optional hint="Only if it is an approved, documented grade.">
                  <input className="a-input" value={p.grade} disabled={ro} onChange={(e) => set("grade", e.target.value)} placeholder="e.g. IP / BP / USP" />
                </Field>
              </div>
              <Field label="Applications" optional hint="Approved application areas only. Press Enter to add each.">
                <ListInput value={p.applications} onChange={(v) => set("applications", v)} placeholder="e.g. Tablet formulations" />
              </Field>
              <div className="a-field">
                <span className="a-label">Technical documents<span className="opt">optional — approved documents only</span></span>
                {p.documents.length === 0 && <span className="a-hint">No documents attached. Only add documents that have been approved for sharing.</span>}
                {p.documents.map((doc, i) => (
                  <div key={i} className="a-row" style={{ gap: 6 }}>
                    <input className="a-input sm" style={{ flex: "0 0 180px" }} placeholder="Label (e.g. COA template)" value={doc.label || ""} disabled={ro} onChange={(e) => { const n = [...p.documents]; n[i] = { ...n[i], label: e.target.value }; set("documents", n); }} />
                    <input className="a-input sm a-grow" placeholder="https://… or /path/to.pdf" value={doc.url || ""} disabled={ro} onChange={(e) => { const n = [...p.documents]; n[i] = { ...n[i], url: e.target.value }; set("documents", n); }} />
                    {!ro && <button type="button" className="a-icobtn" onClick={() => set("documents", p.documents.filter((_, j) => j !== i))} aria-label="Remove document"><X size={14} /></button>}
                  </div>
                ))}
                {!ro && <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => set("documents", [...p.documents, { label: "", url: "" }])}><Plus size={12} /> Add document link</button>}
              </div>
            </div>
          </div>

          {/* SEO */}
          <div className="a-card">
            <div className="a-card-head"><h3>SEO overrides</h3><span className="hint">Optional — the product name is used when these are blank</span></div>
            <div className="a-card-pad a-col" style={{ gap: 13 }}>
              <Field label="SEO title" optional>
                <input className="a-input" value={p.seoTitle} disabled={ro} onChange={(e) => set("seoTitle", e.target.value)} />
              </Field>
              <Field label="Meta description" optional>
                <textarea className="a-textarea" rows={2} value={p.seoDescription} disabled={ro} onChange={(e) => set("seoDescription", e.target.value)} />
              </Field>
              <Field label="Canonical URL" optional>
                <input className="a-input" value={p.canonical} disabled={ro} onChange={(e) => set("canonical", e.target.value)} placeholder="https://www.livepharma.in/…" />
              </Field>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="a-col" style={{ gap: 16 }}>
          <div className="a-card">
            <div className="a-card-head"><h3>Publishing</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 12 }}>
              <Field label="Status">
                <select className="a-select" value={p.status} disabled={ro} onChange={(e) => set("status", e.target.value)}>
                  <option value="draft">Draft — hidden from the site</option>
                  <option value="published">Published — live on the site</option>
                  <option value="archived">Archived — retired from the site</option>
                </select>
              </Field>
              <div className="a-row" style={{ justifyContent: "space-between" }}>
                <span className="a-label" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Star size={13} style={{ color: "var(--a-warn)" }} /> Featured product</span>
                <Switch on={p.featured} onChange={(v) => set("featured", v)} label="Featured" />
              </div>
              <Field label="Sort order" optional hint="Lower numbers appear first in lists.">
                <input className="a-input sm" type="number" value={p.sort} disabled={ro} onChange={(e) => set("sort", Number(e.target.value) || 0)} />
              </Field>
              {!isNew && <div className="a-row" style={{ gap: 6 }}>Status: <Badge tone={PRODUCT_STATUS_BADGE[p.status] || "grey"}>{p.status}</Badge></div>}
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Image</h3><span className="hint">4:3 or 16:10 works best</span></div>
            <div className="a-card-pad a-col" style={{ gap: 11 }}>
              <div style={{ aspectRatio: "4/3", borderRadius: 7, overflow: "hidden", background: "#eef1f4", border: "1px solid var(--a-line)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                {p.image ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.imageAlt || p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    {!ro && <button type="button" className="a-icobtn" style={{ position: "absolute", top: 6, right: 6, background: "rgba(255,255,255,0.92)" }} onClick={() => set("image", "")} aria-label="Remove image"><X size={14} /></button>}
                  </>
                ) : (
                  <span className="a-faint" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 11.5 }}><ImagePlus size={20} /> No image yet</span>
                )}
              </div>
              {!ro && (
                <>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, "main"); e.target.value = ""; }} />
                  <button type="button" className={`a-btn sm ${uploading ? "spin" : ""}`} disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? "Uploading…" : p.image ? "Replace image" : "Upload image"}</button>
                  <Field label="Or paste an image URL" optional>
                    <input className="a-input sm" value={p.image} onChange={(e) => set("image", e.target.value)} placeholder="https://… or /images/…" />
                  </Field>
                  <Field label="Image alt text" optional hint="Describe the image for screen readers and SEO.">
                    <input className="a-input sm" value={p.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} />
                  </Field>
                </>
              )}
              {ro && p.imageAlt && <span className="a-hint">Alt: {p.imageAlt}</span>}
            </div>
          </div>

          <div className="a-card">
            <div className="a-card-head"><h3>Gallery</h3></div>
            <div className="a-card-pad a-col" style={{ gap: 10 }}>
              {p.gallery.length === 0 && <span className="a-hint">No gallery images.</span>}
              {p.gallery.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                  {p.gallery.map((g, i) => (
                    <div key={i} style={{ position: "relative", aspectRatio: "1/1", borderRadius: 6, overflow: "hidden", border: "1px solid var(--a-line)", background: "#eef1f4" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={g} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      {!ro && <button type="button" className="a-icobtn" style={{ position: "absolute", top: 3, right: 3, width: 20, height: 20, background: "rgba(255,255,255,0.92)" }} onClick={() => set("gallery", p.gallery.filter((_, j) => j !== i))} aria-label="Remove from gallery"><X size={11} /></button>}
                    </div>
                  ))}
                </div>
              )}
              {!ro && (
                <>
                  <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f, "gallery"); e.target.value = ""; }} />
                  <button type="button" className="a-btn sm" disabled={uploading} onClick={() => galleryRef.current?.click()}><ImagePlus size={12} /> Add gallery image</button>
                </>
              )}
            </div>
          </div>

          {refs && (refs.enquiries > 0 || refs.quotes > 0) && (
            <div className="a-card a-card-pad" style={{ fontSize: 12.5 }}>
              <b>Linked activity</b>
              <div className="a-mut a-mt8">{refs.enquiries} enquir{refs.enquiries === 1 ? "y" : "ies"} · {refs.quotes} quote request{refs.quotes === 1 ? "" : "s"} reference this product. These records are kept if you archive it.</div>
            </div>
          )}
        </div>
      </div>

      {confirmDel && (
        <ConfirmModal
          title="Delete this product?"
          body={<>If the product has linked enquiries it will be archived instead of deleted to protect sales history. Otherwise it is removed permanently.</>}
          confirmLabel="Delete product"
          danger
          busy={delBusy}
          onClose={() => setConfirmDel(false)}
          onConfirm={() => void remove()}
        />
      )}
      <style>{`@media (max-width: 1024px) { .a-prod-grid { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
