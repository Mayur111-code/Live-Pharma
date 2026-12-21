"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Save, Search, ExternalLink, Globe, FileText, Globe2, CheckCircle2, Info } from "lucide-react";
import { api, useFetch, Badge, Empty, Spinner, useToast, Field, Switch, Modal } from "@/components/admin/AdminUI";

type Defaults = { defaultTitle: string; titleTemplate: string; defaultDescription: string; defaultOgImage: string; keywords: string[]; index: boolean; follow: boolean; sitemapEnabled: boolean; gaId: string };
type Override = { title?: string; description?: string; canonical?: string; ogTitle?: string; ogDescription?: string; ogImage?: string; noindex?: boolean };
type Data = {
  defaults: Defaults;
  overrides: Record<string, Override>;
  posts: { slug: string; title: string; meta_title: string | null; meta_description: string | null; og_image: string | null }[];
  products: { id: string; name: string; seo_title: string | null; seo_description: string | null; canonical: string | null }[];
  pages: { slug: string; title: string; meta_title: string | null; meta_description: string | null; canonical: string | null; og_image: string | null; noindex: number }[];
  canManage: boolean;
};

const STATIC_ROUTES: { path: string; label: string }[] = [
  { path: "/", label: "Home" }, { path: "/about", label: "About" }, { path: "/products", label: "Products" }, { path: "/industries", label: "Industries" },
  { path: "/services", label: "Services" }, { path: "/quality-compliance", label: "Quality & Compliance" }, { path: "/global-presence", label: "Global Presence" },
  { path: "/resources", label: "Resources" }, { path: "/contact", label: "Contact" }, { path: "/request-a-quote", label: "Request a Quote" },
  { path: "/privacy-policy", label: "Privacy Policy" }, { path: "/terms-of-use", label: "Terms of Use" },
];

export default function SeoPage() {
  const { toast } = useToast();
  const { data, loading, error, reload } = useFetch<Data>("/api/admin/seo");
  const [tab, setTab] = useState<"defaults" | "pages" | "content" | "technical">("defaults");
  const [def, setDef] = useState<Defaults | null>(null);
  const [savingDef, setSavingDef] = useState(false);
  const [editPath, setEditPath] = useState<string | null>(null);
  const [ov, setOv] = useState<Override>({});
  const [savingOv, setSavingOv] = useState(false);

  useEffect(() => { if (data?.defaults) setDef({ ...data.defaults, keywords: data.defaults.keywords || [] }); }, [data]);

  const saveDefaults = async () => {
    if (!def) return;
    setSavingDef(true);
    const res = await api("/api/admin/seo", { method: "PUT", body: { defaults: def } });
    setSavingDef(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast("Default SEO settings saved.");
    void reload(true);
  };

  const openOverride = (path: string) => {
    setEditPath(path);
    setOv(data?.overrides?.[path] || {});
  };

  const saveOverride = async () => {
    if (!editPath) return;
    setSavingOv(true);
    const res = await api("/api/admin/seo", { method: "PUT", body: { path: editPath, ...ov } });
    setSavingOv(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(ov.title || ov.description || ov.ogImage || ov.noindex ? `SEO override saved for ${editPath}.` : `Override cleared — ${editPath} uses defaults.`);
    setEditPath(null);
    void reload(true);
  };

  const canManage = data?.canManage;

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">SEO Management</h1>
          <div className="a-sub">Titles, descriptions, social cards and indexing for every public route — plus the sitemap and robots rules.</div>
        </div>
        <div className="a-row">
          <a className="a-btn" href="/sitemap.xml" target="_blank" rel="noreferrer"><ExternalLink size={14} /> sitemap.xml</a>
          <a className="a-btn" href="/robots.txt" target="_blank" rel="noreferrer"><ExternalLink size={14} /> robots.txt</a>
        </div>
      </div>

      {error && <div className="a-card a-card-pad" style={{ color: "var(--a-err)" }}>{error}</div>}
      {loading && !data && <div className="a-card"><Spinner /></div>}

      {data && def && (
        <div className="a-card">
          <div className="a-tabs">
            <button className={`a-tab ${tab === "defaults" ? "on" : ""}`} onClick={() => setTab("defaults")}>Site defaults</button>
            <button className={`a-tab ${tab === "pages" ? "on" : ""}`} onClick={() => setTab("pages")}>Page overrides<span className="n">{STATIC_ROUTES.length}</span></button>
            <button className={`a-tab ${tab === "content" ? "on" : ""}`} onClick={() => setTab("content")}>Products, articles & custom pages</button>
            <button className={`a-tab ${tab === "technical" ? "on" : ""}`} onClick={() => setTab("technical")}>Sitemap & robots</button>
          </div>

          {tab === "defaults" && (
            <div className="a-card-pad a-col" style={{ gap: 14, maxWidth: 760 }}>
              <div className="a-grid-2">
                <Field label="Default title" hint="Used when a page has no specific title."><input className="a-input" value={def.defaultTitle} disabled={!canManage} onChange={(e) => setDef({ ...def, defaultTitle: e.target.value })} /></Field>
                <Field label="Title template" hint="%s is replaced by the page title."><input className="a-input" value={def.titleTemplate} disabled={!canManage} onChange={(e) => setDef({ ...def, titleTemplate: e.target.value })} /></Field>
              </div>
              <Field label="Default meta description" hint="Keep under ~160 characters for search previews."><textarea className="a-textarea" rows={2} value={def.defaultDescription} disabled={!canManage} onChange={(e) => setDef({ ...def, defaultDescription: e.target.value })} /></Field>
              <div className="a-grid-2">
                <Field label="Default social image (OG)"><input className="a-input" value={def.defaultOgImage} disabled={!canManage} onChange={(e) => setDef({ ...def, defaultOgImage: e.target.value })} placeholder="/images/… or https://…" /></Field>
                <Field label="Analytics ID" optional hint="Only if a real, verified measurement ID exists (e.g. G-XXXX)."><input className="a-input" value={def.gaId} disabled={!canManage} onChange={(e) => setDef({ ...def, gaId: e.target.value })} /></Field>
              </div>
              <Field label="Default keywords" optional hint="Comma-separated — modern search engines barely use these, but Bing and social tools still read them.">
                <input className="a-input" value={def.keywords.join(", ")} disabled={!canManage} onChange={(e) => setDef({ ...def, keywords: e.target.value.split(",").map((k) => k.trim()).filter(Boolean) })} />
              </Field>
              <div className="a-grid-3">
                <div className="a-row" style={{ justifyContent: "space-between" }}><div><div className="a-label">Search engines may index the site</div><div className="a-hint">Sets robots meta + robots.txt allow</div></div><Switch on={def.index} onChange={(v) => setDef({ ...def, index: v })} label="Index" /></div>
                <div className="a-row" style={{ justifyContent: "space-between" }}><div><div className="a-label">Follow links</div><div className="a-hint">robots follow directive</div></div><Switch on={def.follow} onChange={(v) => setDef({ ...def, follow: v })} label="Follow" /></div>
                <div className="a-row" style={{ justifyContent: "space-between" }}><div><div className="a-label">Include sitemap.xml</div><div className="a-hint">Dynamic sitemap from published content</div></div><Switch on={def.sitemapEnabled} onChange={(v) => setDef({ ...def, sitemapEnabled: v })} label="Sitemap" /></div>
              </div>
              {canManage && <div className="a-row"><button className={`a-btn teal ${savingDef ? "spin" : ""}`} disabled={savingDef} onClick={() => void saveDefaults()}><Save size={14} /> Save SEO defaults</button></div>}
            </div>
          )}

          {tab === "pages" && (
            <div className="a-tablewrap">
              <table className="a-table">
                <thead>
                  <tr><th>Route</th><th>Meta title override</th><th>Description override</th><th>Indexing</th><th className="right">Actions</th></tr>
                </thead>
                <tbody>
                  {STATIC_ROUTES.map((r) => {
                    const o = data.overrides?.[r.path];
                    const has = o && (o.title || o.description || o.canonical || o.ogTitle || o.ogDescription || o.ogImage || o.noindex);
                    return (
                      <tr key={r.path}>
                        <td>
                          <div className="a-row-main">{r.label}</div>
                          <div className="a-row-sub a-tnum">{r.path}</div>
                        </td>
                        <td>{o?.title ? <span className="a-trunc" style={{ display: "inline-block", maxWidth: 240 }}>{o.title}</span> : <span className="a-faint">Using page default</span>}</td>
                        <td>{o?.description ? <span className="a-trunc" style={{ display: "inline-block", maxWidth: 260 }}>{o.description}</span> : <span className="a-faint">Using page default</span>}</td>
                        <td>{o?.noindex ? <Badge tone="red">Noindex</Badge> : <Badge tone="green">Index</Badge>}</td>
                        <td className="right tight">
                          <button className="a-btn sm" onClick={() => openOverride(r.path)} disabled={!canManage}>{has ? "Edit override" : "Add override"}</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === "content" && (
            <div className="a-card-pad a-col" style={{ gap: 18 }}>
              <div>
                <div className="a-eyebrow a-mb8">Articles — edit SEO inside the article editor</div>
                {data.posts.length === 0 && <div className="a-hint">No articles yet.</div>}
                <div className="a-col" style={{ gap: 6 }}>
                  {data.posts.slice(0, 12).map((p) => (
                    <div key={p.slug} className="a-row" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--a-line-soft)", paddingBottom: 6 }}>
                      <span style={{ fontWeight: 600, fontSize: 12.5 }} className="a-trunc">{p.title}</span>
                      <span className="a-row" style={{ gap: 6 }}>
                        <Badge tone={p.meta_title ? "teal" : "grey"} plain>{p.meta_title ? "Custom meta" : "Fallback"}</Badge>
                        <a className="a-btn sm ghost" href={`/resources/${p.slug}`} target="_blank" rel="noreferrer"><ExternalLink size={12} /></a>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="a-eyebrow a-mb8">Products — edit SEO inside each product</div>
                {data.products.length === 0 && <div className="a-hint">No published products yet.</div>}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 6 }}>
                  {data.products.slice(0, 18).map((p) => (
                    <a key={p.id} href={`/admin/products/${encodeURIComponent(p.id)}`} className="a-row" style={{ justifyContent: "space-between", border: "1px solid var(--a-line-soft)", borderRadius: 6, padding: "6px 9px", fontSize: 12.5 }}>
                      <span className="a-trunc" style={{ fontWeight: 600 }}>{p.name}</span>
                      <Badge tone={p.seo_title ? "teal" : "grey"} plain>{p.seo_title ? "Custom" : "Auto"}</Badge>
                    </a>
                  ))}
                </div>
                <div className="a-hint a-mt8">Showing the first 18 published products — open a product and use its SEO section for the rest.</div>
              </div>
              <div>
                <div className="a-eyebrow a-mb8">Custom pages</div>
                {data.pages.length === 0 ? <div className="a-hint">No custom pages yet.</div> : (
                  <div className="a-col" style={{ gap: 6 }}>
                    {data.pages.map((p) => (
                      <div key={p.slug} className="a-row" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--a-line-soft)", paddingBottom: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: 12.5 }}>{p.title} <span className="a-faint">· /p/{p.slug}</span></span>
                        <span className="a-row" style={{ gap: 6 }}>
                          {p.noindex ? <Badge tone="red">Noindex</Badge> : null}
                          <a className="a-btn sm" href={`/admin/pages`}>Open pages</a>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "technical" && (
            <div className="a-card-pad a-col" style={{ gap: 14, maxWidth: 720 }}>
              <div className="a-row" style={{ gap: 8 }}><Globe2 size={16} /><b>Sitemap.xml</b></div>
              <div className="a-mut" style={{ fontSize: 13, lineHeight: 1.65 }}>
                The sitemap is generated dynamically from the database: all static routes, every active product category, every published article (including scheduled ones once their time arrives) and every published custom page. Unpublished drafts never appear. The toggle in <b>Site defaults</b> controls whether the sitemap is emitted.
              </div>
              <div className="a-row" style={{ gap: 8 }}><Globe size={16} /><b>robots.txt</b></div>
              <div className="a-mut" style={{ fontSize: 13, lineHeight: 1.65 }}>
                Points crawlers to the sitemap, blocks <code>/api/</code> and <code>/admin</code>, and reflects the site-wide index switch from <b>Site defaults</b>.
              </div>
              <div className="a-card a-card-pad" style={{ background: "var(--a-info-soft)", borderColor: "#c9daf2", fontSize: 12.5, display: "flex", gap: 8 }}>
                <Info size={15} style={{ color: "var(--a-info)", flex: "0 0 auto", marginTop: 1 }} />
                <div>Honest SEO note: titles and descriptions improve how pages <b>appear</b> in results, but no setting here can promise a ranking position — that depends on content, authority and competition.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {editPath && (
        <Modal
          title={`SEO override — ${editPath}`}
          onClose={() => setEditPath(null)}
          footer={<><button className="a-btn" onClick={() => setEditPath(null)} disabled={savingOv}>Cancel</button><button className={`a-btn teal ${savingOv ? "spin" : ""}`} disabled={savingOv} onClick={() => void saveOverride()}><Save size={13} /> Save override</button></>}
        >
          <p className="a-hint">Anything left blank falls back to the page’s built-in default. Clear all fields to remove the override.</p>
          <Field label="Meta title"><input className="a-input" value={ov.title || ""} onChange={(e) => setOv({ ...ov, title: e.target.value })} placeholder="Leave blank for the page default" /></Field>
          <Field label="Meta description"><textarea className="a-textarea" rows={3} value={ov.description || ""} onChange={(e) => setOv({ ...ov, description: e.target.value })} /></Field>
          <div className="a-grid-2">
            <Field label="Canonical URL" optional><input className="a-input" value={ov.canonical || ""} onChange={(e) => setOv({ ...ov, canonical: e.target.value })} placeholder="https://www.livepharma.in/…" /></Field>
            <Field label="OG image" optional><input className="a-input" value={ov.ogImage || ""} onChange={(e) => setOv({ ...ov, ogImage: e.target.value })} /></Field>
            <Field label="OG title" optional><input className="a-input" value={ov.ogTitle || ""} onChange={(e) => setOv({ ...ov, ogTitle: e.target.value })} /></Field>
            <Field label="OG description" optional><input className="a-input" value={ov.ogDescription || ""} onChange={(e) => setOv({ ...ov, ogDescription: e.target.value })} /></Field>
          </div>
          <div className="a-row" style={{ justifyContent: "space-between" }}>
            <div><div className="a-label">Hide from search engines (noindex)</div><div className="a-hint">Use sparingly — e.g. thank-you pages.</div></div>
            <Switch on={!!ov.noindex} onChange={(v) => setOv({ ...ov, noindex: v })} label="Noindex" />
          </div>
        </Modal>
      )}
    </>
  );
}
