"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Download, Trash2, Archive, Upload, EyeOff, CheckSquare, Square, RefreshCw, Library } from "lucide-react";
import { api, useFetch, useDebounced, Badge, Empty, Pager, Spinner, PRODUCT_STATUS_BADGE, useToast, ConfirmModal, fmtDate, useCopy } from "@/components/admin/AdminUI";
import { useShell } from "@/components/admin/AdminShell";

type Row = { id: string; name: string; code: string | null; category: string; family: string; meta: string | null; grade: string | null; status: string; featured: boolean; image: string | null; updated_at: string };
type Data = { products: Row[]; total: number; page: number; perPage: number; pages: number; categories: { slug: string; display: string; idx: string; active: number }[]; statusCounts: Record<string, number>; canManage: boolean };

export default function ProductsPage() {
  const { toast } = useToast();
  useShell();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("updated");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  const url = useMemo(() => {
    const p = new URLSearchParams();
    if (dq) p.set("q", dq);
    if (category) p.set("category", category);
    if (status) p.set("status", status);
    p.set("sort", sort);
    p.set("page", String(page));
    p.set("perPage", "25");
    return `/api/admin/products?${p.toString()}`;
  }, [dq, category, status, sort, page]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  useEffect(() => setPage(1), [dq, category, status, sort]);
  useEffect(() => { setSel(new Set()); }, [url]);

  const rows = data?.products || [];
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.id));

  const toggle = (id: string) => {
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };
  const toggleAll = () => {
    setSel(allSel ? new Set() : new Set(rows.map((r) => r.id)));
  };

  const bulk = async (action: string) => {
    if (!sel.size) return;
    setBusy(action);
    const res = await api<{ changed?: number; deleted?: number }>("/api/admin/products", { method: "PATCH", body: { action, ids: Array.from(sel) } });
    setBusy("");
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(`${res.changed ?? res.deleted} product${(res.changed ?? res.deleted) === 1 ? "" : "s"} ${action === "publish" ? "published" : action === "unpublish" || action === "draft" ? "moved to draft" : "archived"}.`);
    setSel(new Set());
    void reload(true);
  };

  const catName = (slug: string) => data?.categories.find((c) => c.slug === slug)?.display || slug;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Products</h1>
          <div className="a-sub">{data ? `${data.total} product${data.total === 1 ? "" : "s"} in the catalogue across ${data.categories.length} categories.` : "Catalogue management."}</div>
        </div>
        <div className="a-row">
          <a className="a-btn" href={`/api/admin/products?export=csv${category ? `&category=${category}` : ""}${status ? `&status=${status}` : ""}${dq ? `&q=${encodeURIComponent(dq)}` : ""}`} target="_blank" rel="noreferrer"><Download size={14} /> Export CSV</a>
          {data?.canManage && <Link href="/admin/products/new" className="a-btn teal"><Plus size={14} /> New product</Link>}
        </div>
      </div>

      <div className="a-card">
        <div className="a-tabs" role="tablist">
          {[["", "All"], ["published", "Published"], ["draft", "Draft"], ["archived", "Archived"]].map(([v, l]) => (
            <button key={v} className={`a-tab ${status === v ? "on" : ""}`} onClick={() => setStatus(v)}>
              {l}{data ? <span className="n">{v ? data.statusCounts[v] || 0 : Object.values(data.statusCounts).reduce((a, b) => a + b, 0)}</span> : null}
            </button>
          ))}
        </div>
        <div className="a-toolbar">
          <div className="a-searchbox">
            <Search size={13.5} />
            <input placeholder="Search name, ID, family, code…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          </div>
          <select className="a-select sm" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" style={{ width: 170 }}>
            <option value="">All categories</option>
            {data?.categories.map((c) => <option key={c.slug} value={c.slug}>{c.display}</option>)}
          </select>
          <select className="a-select sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" style={{ width: 150 }}>
            <option value="updated">Recently updated</option>
            <option value="name">Name A–Z</option>
            <option value="category">Category</option>
            <option value="added">Newest added</option>
          </select>
          <span className="a-grow" />
          <button className="a-btn sm ghost" onClick={() => void reload(true)} title="Refresh"><RefreshCw size={13} /></button>
        </div>

        {sel.size > 0 && data?.canManage && (
          <div className="a-toolbar" style={{ background: "var(--a-accent-soft)", borderBottom: "1px solid #cfe6e4" }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--a-accent-ink)" }}>{sel.size} selected</span>
            <span className="a-grow" />
            <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("publish")}><Upload size={12} /> Publish</button>
            <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("unpublish")}><EyeOff size={12} /> Move to draft</button>
            <button className="a-btn sm" disabled={!!busy} onClick={() => void bulk("archive")}><Archive size={12} /> Archive</button>
            <button className="a-btn sm danger" disabled={!!busy} onClick={() => setConfirmDel(true)}><Trash2 size={12} /> Archive selected</button>
            <button className="a-btn sm ghost" onClick={() => setSel(new Set())}>Clear</button>
          </div>
        )}

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
        {loading && !data && <Spinner />}

        {data && rows.length === 0 && (
          <Empty title="No products match this view" sub={dq || category || status ? "Try clearing a filter or searching for something else." : "Add the first product to get started."} action={data.canManage ? <Link href="/admin/products/new" className="a-btn teal sm"><Plus size={13} /> New product</Link> : undefined} />
        )}

        {rows.length > 0 && (
          <>
            <div className="a-tablewrap">
              <table className="a-table">
                <thead>
                  <tr>
                    <th className="tight">
                      {data?.canManage ? (
                        <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={toggleAll} aria-label="Select all">{allSel ? <CheckSquare size={15} /> : <Square size={15} />}</button>
                      ) : null}
                    </th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Family</th>
                    <th className="a-hide-sm">Grade</th>
                    <th>Status</th>
                    <th className="a-hide-sm">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="tight">
                        {data?.canManage ? (
                          <button className="a-icobtn" style={{ width: 18, height: 18 }} onClick={() => toggle(r.id)} aria-label={`Select ${r.name}`} aria-pressed={sel.has(r.id)}>
                            {sel.has(r.id) ? <CheckSquare size={15} style={{ color: "var(--a-accent)" }} /> : <Square size={15} />}
                          </button>
                        ) : null}
                      </td>
                      <td>
                        <Link href={`/admin/products/${r.id}`} className="a-row-main" style={{ display: "block" }}>{r.name}{r.featured && <span className="a-badge teal plain" style={{ marginLeft: 7 }}>Featured</span>}</Link>
                        <div className="a-row-sub">{r.code || r.id}</div>
                      </td>
                      <td><span className="a-mut">{catName(r.category)}</span></td>
                      <td className="a-mut">{r.family || "—"}</td>
                      <td className="a-hide-sm a-mut">{r.grade || "—"}</td>
                      <td><Badge tone={PRODUCT_STATUS_BADGE[r.status] || "grey"}>{r.status}</Badge></td>
                      <td className="a-hide-sm a-mut a-nowrap">{fmtDate(r.updated_at, false)}</td>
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
        <ConfirmModal
          title="Archive selected products?"
          body={`${sel.size} product(s) will be moved to Archived and hidden from the public website. Nothing is permanently deleted, and you can restore them any time.`}
          confirmLabel="Archive them"
          danger
          busy={!!busy}
          onClose={() => setConfirmDel(false)}
          onConfirm={async () => { setConfirmDel(false); await bulk("archive"); }}
        />
      )}
    </>
  );
}
