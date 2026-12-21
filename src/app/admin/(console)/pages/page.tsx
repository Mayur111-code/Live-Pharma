"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, ExternalLink, Save, Eye, EyeOff, ArrowUp, ArrowDown, Globe, Navigation, Send, RotateCcw, CheckCircle2 } from "lucide-react";
import { api, useFetch, Badge, Empty, Spinner, useToast, ConfirmModal, Modal, Field, Switch, fmtDate } from "@/components/admin/AdminUI";
import BlockEditor, { type Block } from "@/components/admin/PageBuilder";

type PageRow = { id: number; slug: string; path: string; title: string; kind: string; status: string; has_draft: boolean; updated_at: string; published_at: string | null; noindex: boolean };
type PageDetail = PageRow & { blocks_draft: Block[]; blocks_published: Block[]; metaTitle: string; metaDescription: string; canonical: string; ogTitle: string; ogDescription: string; ogImage: string };
type NavItem = { id: number; location: string; label: string; href: string; note: string | null; heading: string | null; visible: boolean };
type NavData = { nav: Record<string, NavItem[]>; canManage: boolean };

const LOCATIONS: { key: string; label: string; hint: string }[] = [
  { key: "header", label: "Header navigation", hint: "Primary links in the top bar, in order." },
  { key: "mega", label: "Products mega menu", hint: "Columns shown under the Products link." },
  { key: "footer", label: "Footer columns", hint: "Links grouped by column heading." },
  { key: "legal", label: "Legal bar", hint: "Small print links at the very bottom." },
];

export default function PagesNavPage() {
  const [tab, setTab] = useState<"pages" | "nav">("pages");
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Pages & Navigation</h1>
          <div className="a-sub">Build custom pages from structured sections, and manage every menu on the site.</div>
        </div>
      </div>
      <div className="a-card">
        <div className="a-tabs">
          <button className={`a-tab ${tab === "pages" ? "on" : ""}`} onClick={() => setTab("pages")}><Globe size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} /> Custom pages</button>
          <button className={`a-tab ${tab === "nav" ? "on" : ""}`} onClick={() => setTab("nav")}><Navigation size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} /> Navigation menus</button>
        </div>
        {tab === "pages" ? <PagesPanel /> : <NavPanel />}
      </div>
    </>
  );
}

/* ------------------------------ pages ------------------------------ */
function PagesPanel() {
  const router = useRouter();
  const { toast } = useToast();
  const { data, loading, error, reload } = useFetch<{ pages: PageRow[]; canManage: boolean }>("/api/admin/pages");
  const [toDelete, setToDelete] = useState<PageRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [createErr, setCreateErr] = useState("");

  const create = async () => {
    setCreateErr("");
    if (newTitle.trim().length < 2) return setCreateErr("Give the page a title.");
    setBusy(true);
    const res = await api<{ id: number }>("/api/admin/pages", { body: { title: newTitle.trim(), slug: newSlug.trim(), blocks: [] } });
    setBusy(false);
    if (!res.ok) return setCreateErr(res.error);
    toast("Page created as a draft.");
    router.push(`/admin/pages/${(res as unknown as { id: number }).id}`);
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const res = await api(`/api/admin/pages/${toDelete.id}`, { method: "DELETE", body: {} });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Page deleted.");
    setToDelete(null);
    void reload(true);
  };

  return (
    <>
      {data?.canManage && (
        <div className="a-toolbar">
          <span className="a-hint">Custom pages live at <code>/p/&lt;slug&gt;</code>. Draft changes are invisible until published.</span>
          <span className="a-grow" />
          <button className="a-btn teal sm" onClick={() => setCreating(true)}><Plus size={13} /> New page</button>
        </div>
      )}
      {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}
      {loading && !data && <Spinner />}
      {data && data.pages.length === 0 && <Empty title="No custom pages yet" sub="Create landing pages from structured blocks — no arbitrary HTML." action={data.canManage ? <button className="a-btn teal sm" onClick={() => setCreating(true)}><Plus size={13} /> New page</button> : undefined} />}
      {data && data.pages.length > 0 && (
        <div className="a-tablewrap">
          <table className="a-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>URL</th>
                <th>Status</th>
                <th className="a-hide-sm">Updated</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.pages.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link href={`/admin/pages/${p.id}`} className="a-row-main" style={{ display: "block" }}>{p.title}</Link>
                    <div className="a-row-sub">{p.kind === "custom" ? "Custom page" : p.kind}</div>
                  </td>
                  <td className="a-mut">/p/{p.slug}</td>
                  <td>
                    <div className="a-row" style={{ gap: 5 }}>
                      <Badge tone={p.status === "published" ? "green" : "grey"}>{p.status}</Badge>
                      {p.has_draft && p.status === "published" && <Badge tone="amber">Unpublished changes</Badge>}
                      {p.noindex && <Badge tone="grey" plain>noindex</Badge>}
                    </div>
                  </td>
                  <td className="a-hide-sm a-mut a-nowrap">{fmtDate(p.updated_at, false)}</td>
                  <td className="right tight">
                    {p.status === "published" && <a className="a-btn sm" href={`/p/${p.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={12} /></a>}{" "}
                    {data.canManage && (
                      <>
                        <Link className="a-btn sm" href={`/admin/pages/${p.id}`}><Pencil size={12} /> Edit</Link>{" "}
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

      {creating && (
        <Modal title="New custom page" onClose={() => setCreating(false)} footer={<><button className="a-btn" onClick={() => setCreating(false)} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void create()} disabled={busy}>Create draft page</button></>}>
          {createErr && <div className="a-err-text">{createErr}</div>}
          <p className="a-hint">The page starts as a draft at <code>/p/&lt;slug&gt;</code>. You’ll add its sections in the builder, preview, and publish when ready.</p>
          <Field label="Page title"><input className="a-input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Packaging & Labelling" autoFocus /></Field>
          <Field label="Slug" optional hint="Leave blank to generate from the title."><input className="a-input" value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="packaging-labelling" /></Field>
        </Modal>
      )}
      {toDelete && <ConfirmModal title={`Delete “${toDelete.title}”?`} body={<>The page and its public URL <code>/p/{toDelete.slug}</code> will be removed. {toDelete.status === "published" ? "It is currently live — visitors will get a 404 after deletion." : ""}</>} confirmLabel="Delete page" danger busy={busy} onClose={() => setToDelete(null)} onConfirm={() => void remove()} />}
    </>
  );
}

/* ------------------------------ navigation ------------------------------ */
function NavPanel() {
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useFetch<NavData>("/api/admin/nav");
  const [loc, setLoc] = useState("header");
  const [addOpen, setAddOpen] = useState(false);
  const [nf, setNf] = useState({ label: "", href: "", heading: "", note: "" });
  const [busy, setBusy] = useState(false);

  const items = useMemo(() => data?.nav?.[loc] || [], [data, loc]);

  const update = async (item: NavItem, patch: Partial<NavItem>) => {
    // optimistic
    if (data) {
      const n = { ...data.nav, [loc]: (data.nav[loc] || []).map((x) => (x.id === item.id ? { ...x, ...patch } : x)) };
      setData({ ...data, nav: n });
    }
    const res = await api("/api/admin/nav", { method: "PUT", body: { id: item.id, label: patch.label ?? item.label, href: patch.href ?? item.href, note: patch.note ?? item.note, heading: patch.heading ?? item.heading, visible: patch.visible ?? item.visible } });
    if (!res.ok) { toast(res.error, "err"); void reload(true); }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const list = [...items];
    [list[i], list[j]] = [list[j], list[i]];
    if (data) setData({ ...data, nav: { ...data.nav, [loc]: list } });
    const res = await api("/api/admin/nav", { method: "PUT", body: { order: list.map((x) => x.id) } });
    if (!res.ok) { toast(res.error, "err"); void reload(true); return; }
    toast("Order saved.");
  };

  const add = async () => {
    if (nf.label.trim().length < 1) { toast("Give the link a label.", "err"); return; }
    setBusy(true);
    const res = await api("/api/admin/nav", { body: { location: loc, label: nf.label, href: nf.href, heading: nf.heading, note: nf.note } });
    setBusy(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setNf({ label: "", href: "", heading: "", note: "" });
    setAddOpen(false);
    toast("Link added.");
    void reload(true);
  };

  const del = async (item: NavItem) => {
    const res = await api(`/api/admin/nav?id=${item.id}`, { method: "DELETE", body: {} });
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Link removed.");
    void reload(true);
  };

  const meta = LOCATIONS.find((l) => l.key === loc)!;
  const canManage = data?.canManage;

  return (
    <>
      <div className="a-tabs" style={{ borderBottom: "none", padding: "8px 10px 0" }}>
        {LOCATIONS.map((l) => (
          <button key={l.key} className={`a-tab ${loc === l.key ? "on" : ""}`} onClick={() => setLoc(l.key)}>{l.label}<span className="n">{(data?.nav?.[l.key] || []).length}</span></button>
        ))}
      </div>
      <div className="a-toolbar">
        <span className="a-hint">{meta.hint}</span>
        <span className="a-grow" />
        {canManage && <button className="a-btn sm teal" onClick={() => setAddOpen(true)}><Plus size={13} /> Add link</button>}
      </div>
      {error && <div className="a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}
      {loading && !data && <Spinner />}
      {data && items.length === 0 && <Empty title="No links in this menu" sub="Add a link to get started." />}
      {data && items.length > 0 && (
        <div className="a-tablewrap">
          <table className="a-table">
            <thead>
              <tr>
                <th className="tight">Order</th>
                <th>Label</th>
                <th className="a-hide-sm">Link</th>
                {loc === "footer" && <th className="a-hide-sm">Column heading</th>}
                {loc === "mega" && <th className="a-hide-sm">Column heading</th>}
                <th>Visible</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={it.id}>
                  <td className="tight">
                    <div className="a-row" style={{ gap: 1 }}>
                      <button className="a-icobtn" disabled={i === 0 || !canManage} onClick={() => void move(i, -1)} aria-label="Move up"><ArrowUp size={13} /></button>
                      <button className="a-icobtn" disabled={i === items.length - 1 || !canManage} onClick={() => void move(i, 1)} aria-label="Move down"><ArrowDown size={13} /></button>
                    </div>
                  </td>
                  <td>
                    {canManage ? (
                      <input className="a-input sm" defaultValue={it.label} key={`l-${it.id}-${it.label}`} onBlur={(e) => { if (e.target.value !== it.label && e.target.value.trim()) void update(it, { label: e.target.value.trim() }); }} aria-label="Label" style={{ maxWidth: 200 }} />
                    ) : <span className="a-row-main">{it.label}</span>}
                  </td>
                  <td className="a-hide-sm">
                    {canManage ? (
                      <input className="a-input sm" defaultValue={it.href} key={`h-${it.id}-${it.href}`} onBlur={(e) => { if (e.target.value !== it.href) void update(it, { href: e.target.value.trim() || "#" }); }} aria-label="Link" style={{ maxWidth: 260, fontFamily: "ui-monospace, monospace", fontSize: 12 }} />
                    ) : <span className="a-mut">{it.href}</span>}
                  </td>
                  {(loc === "footer" || loc === "mega") && (
                    <td className="a-hide-sm">
                      {canManage ? (
                        <input className="a-input sm" defaultValue={it.heading || ""} key={`g-${it.id}-${it.heading || ""}`} onBlur={(e) => { if ((e.target.value || null) !== it.heading) void update(it, { heading: e.target.value || null }); }} aria-label="Heading" style={{ maxWidth: 180 }} />
                      ) : <span className="a-mut">{it.heading || "—"}</span>}
                    </td>
                  )}
                  <td>
                    {canManage ? <Switch on={it.visible} onChange={(v) => void update(it, { visible: v })} label={`Toggle ${it.label}`} /> : <Badge tone={it.visible ? "green" : "grey"}>{it.visible ? "Shown" : "Hidden"}</Badge>}
                  </td>
                  <td className="right tight">
                    {canManage && <button className="a-btn sm danger" onClick={() => void del(it)}><Trash2 size={12} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {addOpen && (
        <Modal title={`Add link — ${meta.label}`} onClose={() => setAddOpen(false)} footer={<><button className="a-btn" onClick={() => setAddOpen(false)} disabled={busy}>Cancel</button><button className={`a-btn teal ${busy ? "spin" : ""}`} onClick={() => void add()} disabled={busy}>Add link</button></>}>
          <Field label="Label"><input className="a-input" value={nf.label} onChange={(e) => setNf({ ...nf, label: e.target.value })} autoFocus placeholder="e.g. Packaging" /></Field>
          <Field label="Link" hint="Internal path (/about) or full https:// URL."><input className="a-input" value={nf.href} onChange={(e) => setNf({ ...nf, href: e.target.value })} placeholder="/about" /></Field>
          {(loc === "footer" || loc === "mega") && <Field label="Column heading" optional hint="Links sharing a heading are grouped under it."><input className="a-input" value={nf.heading} onChange={(e) => setNf({ ...nf, heading: e.target.value })} placeholder="e.g. Company" /></Field>}
          <Field label="Note" optional hint="Small helper text under the link in mega menus."><input className="a-input" value={nf.note} onChange={(e) => setNf({ ...nf, note: e.target.value })} /></Field>
        </Modal>
      )}
    </>
  );
}
