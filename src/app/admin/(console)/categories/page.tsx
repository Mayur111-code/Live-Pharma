"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Tags } from "lucide-react";
import { api, useFetch, Badge, Empty, Spinner, Modal, Field, ConfirmModal, useToast, Switch } from "@/components/admin/AdminUI";

type Cat = {
  id: number; slug: string; sort: number; idx: string; code: string; name: string; display: string; tagline: string; summary: string;
  description: string[]; image: string; image_alt: string; examples: string[]; families: string[]; notes: string[]; active: boolean;
  productCount: number; publishedCount: number;
};
type Data = { categories: Cat[]; canManage: boolean };

function Csv(v: string[] | undefined) { return (v || []).join("\n"); }
function fromLines(v: string) { return v.split("\n").map((x) => x.trim()).filter(Boolean); }

export default function CategoriesPage() {
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useFetch<Data>("/api/admin/categories");
  const [editing, setEditing] = useState<Cat | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [toDelete, setToDelete] = useState<Cat | null>(null);

  const sorted = useMemo(() => [...(data?.categories || [])].sort((a, b) => a.sort - b.sort), [data]);

  const [f, setF] = useState({ name: "", display: "", slug: "", idx: "", code: "", tagline: "", summary: "", image: "", imageAlt: "", description: "", examples: "", families: "", notes: "", active: true });

  const open = (c: Cat | "new") => {
    setErr("");
    if (c === "new") {
      setF({ name: "", display: "", slug: "", idx: "", code: "", tagline: "", summary: "", image: "", imageAlt: "", description: "", examples: "", families: "", notes: "", active: true });
    } else {
      setF({ name: c.name, display: c.display, slug: c.slug, idx: c.idx, code: c.code, tagline: c.tagline, summary: c.summary, image: c.image, imageAlt: c.image_alt, description: Csv(c.description), examples: Csv(c.examples), families: Csv(c.families), notes: Csv(c.notes), active: c.active });
    }
    setEditing(c);
  };

  const save = async () => {
    setErr("");
    if (f.name.trim().length < 2) return setErr("Category name is required.");
    setBusy(true);
    const body = {
      name: f.name, display: f.display, slug: f.slug, idx: f.idx, code: f.code, tagline: f.tagline, summary: f.summary, image: f.image,
      imageAlt: f.imageAlt, description: fromLines(f.description), examples: fromLines(f.examples), families: fromLines(f.families), notes: fromLines(f.notes), active: f.active,
    };
    const res = editing === "new"
      ? await api<{ slug: string }>("/api/admin/categories", { body })
      : await api(`/api/admin/categories/${encodeURIComponent((editing as Cat).slug)}`, { method: "PUT", body });
    setBusy(false);
    if (!res.ok) { setErr(res.error); return; }
    toast(editing === "new" ? "Category created." : "Category saved.");
    setEditing(null);
    void reload(true);
  };

  const move = async (cat: Cat, dir: -1 | 1) => {
    const list = [...sorted];
    const i = list.findIndex((c) => c.slug === cat.slug);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    // optimistic update
    if (data) setData({ ...data, categories: list.map((c, k) => ({ ...c, sort: (k + 1) * 10 })) });
    // persist sequentially via PUT (sort field)
    for (let k = 0; k < list.length; k++) {
      await api(`/api/admin/categories/${encodeURIComponent(list[k].slug)}`, { method: "PUT", body: { ...list[k], imageAlt: list[k].image_alt, sort: (k + 1) * 10, active: list[k].active } });
    }
    toast("Order updated.");
    void reload(true);
  };

  const toggleActive = async (c: Cat) => {
    const res = await api(`/api/admin/categories/${encodeURIComponent(c.slug)}`, { method: "PUT", body: { ...c, imageAlt: c.image_alt, active: !c.active } });
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(c.active ? `“${c.display}” hidden from the public catalogue.` : `“${c.display}” is live again.`);
    void reload(true);
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const res = await api(`/api/admin/categories/${encodeURIComponent(toDelete.slug)}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); setToDelete(null); return; }
    toast("Category deleted.");
    setToDelete(null);
    void reload(true);
  };

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Categories</h1>
          <div className="a-sub">The four pillars of the catalogue — order, copy, imagery and visibility.</div>
        </div>
        {data?.canManage && <button className="a-btn teal" onClick={() => open("new")}><Plus size={14} /> New category</button>}
      </div>

      <div className="a-card">
        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}
        {loading && !data && <Spinner />}
        {data && sorted.length === 0 && <Empty title="No categories yet" sub="Create the first category to organise the catalogue." />}
        {sorted.length > 0 && (
          <div className="a-tablewrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th className="tight">Order</th>
                  <th className="tight">Index</th>
                  <th>Category</th>
                  <th className="a-hide-sm">Slug</th>
                  <th>Products</th>
                  <th>Visibility</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((c, i) => (
                  <tr key={c.slug}>
                    <td className="tight">
                      <div className="a-row" style={{ gap: 2 }}>
                        <button className="a-icobtn" disabled={i === 0} onClick={() => void move(c, -1)} aria-label="Move up"><ArrowUp size={13} /></button>
                        <button className="a-icobtn" disabled={i === sorted.length - 1} onClick={() => void move(c, 1)} aria-label="Move down"><ArrowDown size={13} /></button>
                      </div>
                    </td>
                    <td className="tight a-tnum a-mut">{c.idx}</td>
                    <td>
                      <div className="a-row-main">{c.display}</div>
                      <div className="a-row-sub">{c.name}</div>
                    </td>
                    <td className="a-hide-sm a-mut">/products/{c.slug}</td>
                    <td><span className="a-tnum">{c.publishedCount}</span> <span className="a-faint">/ {c.productCount} live</span></td>
                    <td>
                      <div className="a-row" style={{ gap: 7 }}>
                        <Switch on={c.active} onChange={() => void toggleActive(c)} label="Active" />
                        <Badge tone={c.active ? "green" : "grey"}>{c.active ? "Live" : "Hidden"}</Badge>
                      </div>
                    </td>
                    <td className="right tight">
                      <Link className="a-btn sm" href={`/products?category=${c.slug}`} target="_blank"><Tags size={12} /> View</Link>{" "}
                      {data?.canManage && (
                        <>
                          <button className="a-btn sm" onClick={() => open(c)}><Pencil size={12} /> Edit</button>{" "}
                          <button className="a-btn sm danger" onClick={() => setToDelete(c)}><Trash2 size={12} /></button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <Modal
          wide
          title={editing === "new" ? "New category" : `Edit “${(editing as Cat).display}”`}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button className="a-btn" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
              <button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void save()} disabled={busy}>Save category</button>
            </>
          }
        >
          {err && <div className="a-err-text">{err}</div>}
          <div className="a-grid-2">
            <Field label="Name (full)"><input className="a-input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Active Pharmaceutical Ingredients" /></Field>
            <Field label="Display name" hint="Short label used on the site."><input className="a-input" value={f.display} onChange={(e) => setF({ ...f, display: e.target.value })} placeholder="APIs" /></Field>
          </div>
          <div className="a-grid-3">
            <Field label="Slug" optional hint={editing === "new" ? "Auto-generated from display name if blank." : "Fixed after creation."}>
              <input className="a-input" value={f.slug} disabled={editing !== "new"} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="apis" />
            </Field>
            <Field label="Index number" optional hint="e.g. 01"><input className="a-input" value={f.idx} onChange={(e) => setF({ ...f, idx: e.target.value })} /></Field>
            <Field label="Code" optional><input className="a-input" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
          </div>
          <Field label="Tagline" optional><input className="a-input" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></Field>
          <Field label="Summary" optional><textarea className="a-textarea" rows={2} value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} /></Field>
          <Field label="Description" optional hint="One paragraph per line."><textarea className="a-textarea" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <div className="a-grid-2">
            <Field label="Image URL" optional><input className="a-input" value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} /></Field>
            <Field label="Image alt text" optional><input className="a-input" value={f.imageAlt} onChange={(e) => setF({ ...f, imageAlt: e.target.value })} /></Field>
          </div>
          <div className="a-grid-3">
            <Field label="Examples" optional hint="One per line."><textarea className="a-textarea" rows={3} value={f.examples} onChange={(e) => setF({ ...f, examples: e.target.value })} /></Field>
            <Field label="Families" optional hint="One per line."><textarea className="a-textarea" rows={3} value={f.families} onChange={(e) => setF({ ...f, families: e.target.value })} /></Field>
            <Field label="Notes" optional hint="One per line."><textarea className="a-textarea" rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
          </div>
          <div className="a-row" style={{ justifyContent: "space-between" }}>
            <span className="a-label">Visible on the public website</span>
            <Switch on={f.active} onChange={(v) => setF({ ...f, active: v })} label="Active" />
          </div>
        </Modal>
      )}

      {toDelete && (
        <ConfirmModal
          title={`Delete “${toDelete.display}”?`}
          body={toDelete.productCount > 0 ? `This category still holds ${toDelete.productCount} product(s). Move or archive them first — the server will refuse if it still has products.` : "This is permanent. Categories with products cannot be deleted — hide them instead."}
          confirmLabel="Delete category"
          danger
          busy={busy}
          onClose={() => setToDelete(null)}
          onConfirm={() => void remove()}
        />
      )}
    </>
  );
}
