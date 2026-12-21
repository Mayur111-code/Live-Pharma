"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Plus, Pencil, Trash2, ExternalLink, RefreshCw, Eye, EyeOff } from "lucide-react";
import { api, useFetch, useDebounced, Badge, Empty, Spinner, POST_STATUS_BADGE, useToast, ConfirmModal, fmtDate } from "@/components/admin/AdminUI";

type Row = { id: number; slug: string; title: string; category: string; author: string; cover_image: string | null; status: string; published_at: string | null; scheduled_for: string | null; updated_at: string; created_at: string };
type Data = { posts: Row[]; statusCounts: Record<string, number>; categories: string[]; canManage: boolean };

export default function BlogPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);
  const [status, setStatus] = useState("");
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  const url = useMemo(() => `/api/admin/blog?${status ? `status=${status}&` : ""}${dq ? `q=${encodeURIComponent(dq)}` : ""}`, [status, dq]);
  const { data, loading, error, reload } = useFetch<Data>(url);

  const total = data ? Object.values(data.statusCounts).reduce((a, b) => a + b, 0) : 0;

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const res = await api(`/api/admin/blog/${toDelete.id}`, { method: "DELETE", body: {} });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Article deleted.");
    setToDelete(null);
    void reload(true);
  };

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Blog / News</h1>
          <div className="a-sub">Guides and updates published under Resources. Only published articles are visible on the site.</div>
        </div>
        {data?.canManage && <Link href="/admin/blog/new" className="a-btn teal"><Plus size={14} /> New article</Link>}
      </div>

      <div className="a-card">
        <div className="a-tabs">
          {[["", "All"], ["published", "Published"], ["draft", "Drafts"], ["scheduled", "Scheduled"]].map(([v, l]) => (
            <button key={v} className={`a-tab ${status === v ? "on" : ""}`} onClick={() => setStatus(v)}>{l}<span className="n">{v ? data?.statusCounts[v] || 0 : total}</span></button>
          ))}
        </div>
        <div className="a-toolbar">
          <div className="a-searchbox">
            <Search size={13.5} />
            <input placeholder="Title, slug, category…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search articles" />
          </div>
          <span className="a-grow" />
          <button className="a-btn sm ghost" onClick={() => void reload(true)} title="Refresh"><RefreshCw size={13} /></button>
        </div>

        {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}
        {loading && !data && <Spinner />}
        {data && (data.posts || []).length === 0 && <Empty title={dq || status ? "No articles match" : "No articles yet"} sub={dq || status ? "Try clearing filters." : "Write the first guide for the Resources section."} action={data.canManage ? <Link href="/admin/blog/new" className="a-btn teal sm"><Plus size={13} /> New article</Link> : undefined} />}

        {data && (data.posts || []).length > 0 && (
          <div className="a-tablewrap">
            <table className="a-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th className="a-hide-sm">Category</th>
                  <th>Status</th>
                  <th className="a-hide-sm">Date</th>
                  <th className="right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.posts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/admin/blog/${p.id}`} className="a-row-main" style={{ display: "block" }}>{p.title}</Link>
                      <div className="a-row-sub">/resources/{p.slug} · {p.author}</div>
                    </td>
                    <td className="a-hide-sm a-mut">{p.category}</td>
                    <td>
                      <Badge tone={POST_STATUS_BADGE[p.status] || "grey"}>{p.status}</Badge>
                      {p.status === "scheduled" && p.scheduled_for && <div className="a-row-sub">goes live {fmtDate(p.scheduled_for)}</div>}
                    </td>
                    <td className="a-hide-sm a-mut a-nowrap">{fmtDate(p.published_at || p.updated_at, false)}</td>
                    <td className="right tight">
                      {p.status === "published" && <a className="a-btn sm" href={`/resources/${p.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={12} /></a>}{" "}
                      {data.canManage && (
                        <>
                          <Link className="a-btn sm" href={`/admin/blog/${p.id}`}><Pencil size={12} /> Edit</Link>{" "}
                          <button className="a-btn sm danger" onClick={() => setToDelete(p)}><Trash2 size={12} /></button>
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

      {toDelete && (
        <ConfirmModal title={`Delete “${toDelete.title}”?`} body="The article will be permanently removed from the site and the sitemap. This cannot be undone." confirmLabel="Delete article" danger busy={busy} onClose={() => setToDelete(null)} onConfirm={() => void remove()} />
      )}
    </>
  );
}
