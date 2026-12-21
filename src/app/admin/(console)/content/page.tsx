"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Save, RotateCcw, ExternalLink, Monitor, LayoutTemplate, Info } from "lucide-react";
import { api, useFetch, Spinner, Badge, useToast, Empty, ConfirmModal, Switch } from "@/components/admin/AdminUI";
import { AutoField } from "@/components/admin/AutoForm";

/* Content registry mirrored from src/lib/cms/content-registry.ts (labels/paths only) */
/** homeSections ids → editable content keys */
const SECTION_TO_KEY: Record<string, string> = {
  hero: "homeHero", introduction: "homeIntroduction", expertise: "homeExpertise", universe: "homeUniverse",
  capabilities: "homeCapabilities", quality: "homeQuality", global: "homeGlobal", finalCta: "homeFinalCta",
};
const HOME_SECTIONS: Record<string, { key: string; label: string; path: string; hint: string }> = {
  homeHero: { key: "homeHero", label: "Hero", path: "/", hint: "First screen: headline, description, CTAs, imagery" },
  homeIntroduction: { key: "homeIntroduction", label: "Introduction", path: "/", hint: "Who we are, lead paragraph, ledger facts" },
  homeExpertise: { key: "homeExpertise", label: "Expertise", path: "/", hint: "Disciplines list with rail image" },
  homeUniverse: { key: "homeUniverse", label: "Product Universe", path: "/", hint: "Category showcase intro copy" },
  homeCapabilities: { key: "homeCapabilities", label: "Capabilities", path: "/", hint: "Capability cards with images" },
  homeQuality: { key: "homeQuality", label: "Quality & Compliance", path: "/", hint: "Quality narrative, pillars, steps" },
  homeGlobal: { key: "homeGlobal", label: "Global Presence", path: "/", hint: "Coverage lanes and imagery" },
  homeFinalCta: { key: "homeFinalCta", label: "Final CTA", path: "/", hint: "Closing call to action" },
};

const PAGE_KEYS: { key: string; label: string; path: string; group: string }[] = [
  { key: "aboutContent", label: "About page", path: "/about", group: "Inner pages" },
  { key: "servicesContent", label: "Services page", path: "/services", group: "Inner pages" },
  { key: "industriesContent", label: "Industries page", path: "/industries", group: "Inner pages" },
  { key: "qualityPageContent", label: "Quality & Compliance page", path: "/quality-compliance", group: "Inner pages" },
  { key: "globalPageContent", label: "Global Presence page", path: "/global-presence", group: "Inner pages" },
  { key: "resourcesPageContent", label: "Resources page", path: "/resources", group: "Inner pages" },
  { key: "contactPageContent", label: "Contact page", path: "/contact", group: "Inner pages" },
  { key: "quotePageContent", label: "Request a Quote page", path: "/request-a-quote", group: "Inner pages" },
  { key: "productsPageContent", label: "Products page", path: "/products", group: "Inner pages" },
];

type Section = { id: string; label: string; visible: boolean };

export default function ContentPage() {
  return <ContentInner />;
}

function ContentInner() {
  const { toast } = useToast();
  const [tab, setTab] = useState<string>("home");
  const [activeKey, setActiveKey] = useState<string>("homeHero");
  const [value, setValue] = useState<unknown>(null);
  const [original, setOriginal] = useState<string>("");
  const [loadingKey, setLoadingKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [sections, setSections] = useState<Section[] | null>(null);
  const [sectionsDirty, setSectionsDirty] = useState(false);
  const [savingSections, setSavingSections] = useState(false);
  const [drugging, setDragging] = useState<number | null>(null);

  // load sections state
  useEffect(() => {
    if (tab !== "home" || sections) return;
    (async () => {
      const res = await api<{ value: Section[] | null }>("/api/admin/content?key=homeSections");
      if (res.ok && Array.isArray(res.value)) setSections(res.value);
      else setSections([
        { id: "hero", label: "Hero", visible: true }, { id: "introduction", label: "Brand introduction", visible: true },
        { id: "expertise", label: "Pharmaceutical expertise", visible: true }, { id: "universe", label: "Product universe", visible: true },
        { id: "capabilities", label: "Our capabilities", visible: true }, { id: "quality", label: "Quality & compliance", visible: true },
        { id: "marquee", label: "Marquee band", visible: true }, { id: "global", label: "Global connectivity", visible: true },
        { id: "finalCta", label: "Final CTA", visible: true },
      ]);
    })();
  }, [tab, sections]);

  const loadKey = async (key: string) => {
    setActiveKey(key);
    setLoadingKey(true);
    setErr("");
    const res = await api<{ value: unknown }>(`/api/admin/content?key=${encodeURIComponent(key)}`);
    setLoadingKey(false);
    if (!res.ok) { setErr(res.error); return; }
    let v = res.value;
    if (v == null) {
      // Fall back to the API's defaults by requesting the key list metadata is not enough — show empty state
      v = {};
    }
    setValue(v);
    setOriginal(JSON.stringify(v));
  };

  useEffect(() => {
    if (tab === "home") void loadKey(activeKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const dirty = value !== null && JSON.stringify(value) !== original;

  const save = async () => {
    if (!dirty) return;
    setSaving(true);
    const res = await api<{ savedAt: string }>("/api/admin/content", { method: "PUT", body: { key: activeKey, value } });
    setSaving(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setOriginal(JSON.stringify(value));
    toast("Content saved and the public page refreshed.");
  };

  const discard = () => { setValue(JSON.parse(original)); toast("Changes discarded."); };

  const moveSection = (i: number, dir: -1 | 1) => {
    if (!sections) return;
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const n = [...sections];
    [n[i], n[j]] = [n[j], n[i]];
    setSections(n);
    setSectionsDirty(true);
  };
  const toggleSection = (i: number) => {
    if (!sections) return;
    const n = [...sections];
    n[i] = { ...n[i], visible: !n[i].visible };
    setSections(n);
    setSectionsDirty(true);
  };
  const saveSections = async () => {
    if (!sections) return;
    setSavingSections(true);
    const res = await api("/api/admin/content/reorder", { body: { sections: sections.map(({ id, label, visible }) => ({ id, label, visible })) } });
    setSavingSections(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    setSectionsDirty(false);
    toast("Home page structure saved.");
  };

  const currentMeta: { key: string; label: string; path: string; group?: string; hint?: string } = HOME_SECTIONS[activeKey] || PAGE_KEYS.find((p) => p.key === activeKey) || PAGE_KEYS[0];

  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Website Content</h1>
          <div className="a-sub">Edit the actual copy, imagery and structure of every public page. Publishing is immediate.</div>
        </div>
        <div className="a-row">
          {tab === "home" && (
            <button
              className={`a-btn ${savingSections ? "spin" : ""}`}
              disabled={!sectionsDirty || savingSections}
              onClick={() => void saveSections()}
            >
              <Save size={14} /> {savingSections ? "Saving…" : "Save section order"}
            </button>
          )}
        </div>
      </div>

      <div className="a-card a-mb16">
        <div className="a-tabs">
          <button className={`a-tab ${tab === "home" ? "on" : ""}`} onClick={() => setTab("home")}>Homepage</button>
          <button className={`a-tab ${tab === "pages" ? "on" : ""}`} onClick={() => { setTab("pages"); void loadKey("aboutContent"); }}>Inner pages</button>
        </div>

        {tab === "home" && (
          <div style={{ display: "grid", gridTemplateColumns: "260px minmax(0,1fr)", gap: 0 }}>
            {/* section list */}
            <div style={{ borderRight: "1px solid var(--a-line-soft)", padding: "12px 10px" }}>
              <div className="a-eyebrow" style={{ padding: "0 8px 8px" }}>Page structure</div>
              {!sections ? <Spinner /> : (
                <div className="a-col" style={{ gap: 3 }}>
                  {sections.map((s, i) => {
                    const contentKey = SECTION_TO_KEY[s.id];
                    const isEditable = !!contentKey;
                    return (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 3, borderRadius: 6, background: contentKey && activeKey === contentKey ? "var(--a-accent-soft)" : "transparent", padding: "3px 4px" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <button className="a-icobtn" style={{ width: 18, height: 14 }} disabled={i === 0} onClick={() => moveSection(i, -1)} aria-label={`Move ${s.label} up`}><ArrowUp size={11} /></button>
                          <button className="a-icobtn" style={{ width: 18, height: 14 }} disabled={i === sections.length - 1} onClick={() => moveSection(i, 1)} aria-label={`Move ${s.label} down`}><ArrowDown size={11} /></button>
                        </div>
                        <button
                          type="button"
                          disabled={!isEditable}
                          onClick={() => contentKey && void loadKey(contentKey)}
                          style={{ flex: 1, textAlign: "left", background: "none", border: "none", padding: "4px 2px", cursor: isEditable ? "pointer" : "default", fontSize: 12.5, fontWeight: contentKey && activeKey === contentKey ? 700 : 600, color: isEditable ? (activeKey === contentKey ? "var(--a-accent-ink)" : "var(--a-ink)") : "var(--a-faint)", display: "flex", alignItems: "center", gap: 6 }}
                        >
                          <span className="a-tnum" style={{ fontSize: 10.5, color: "var(--a-faint)", fontWeight: 700 }}>{String(i + 1).padStart(2, "0")}</span>
                          <span style={{ flex: 1 }}>{s.label}</span>
                        </button>
                        <button
                          type="button"
                          className="a-icobtn"
                          title={s.visible ? "Hide section" : "Show section"}
                          onClick={() => toggleSection(i)}
                          aria-label={s.visible ? `Hide ${s.label}` : `Show ${s.label}`}
                          style={{ color: s.visible ? "var(--a-accent)" : "var(--a-faint)" }}
                        >
                          {s.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="a-hint" style={{ marginTop: 10, padding: "0 6px" }}>Use the arrows to reorder, the eye to show or hide. Save order after changes. The marquee band is structural and not reorderable here.</p>
            </div>

            {/* editor */}
            <div className="a-card-pad">
              {currentMeta && (
                <div className="a-row a-mb12" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div className="a-row" style={{ gap: 8 }}>
                      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 750 }}>{currentMeta.label}</h2>
                      {dirty && <Badge tone="amber">Unsaved changes</Badge>}
                    </div>
                    <div className="a-sub">{currentMeta.hint || `${currentMeta.group || ""} · ${currentMeta.path}`}</div>
                  </div>
                  <div className="a-row">
                    <a className="a-btn sm" href={currentMeta.path} target="_blank" rel="noreferrer"><ExternalLink size={12} /> View page</a>
                    {dirty && <button className="a-btn sm" onClick={discard}><RotateCcw size={12} /> Discard</button>}
                    <button className={`a-btn sm teal ${saving ? "spin" : ""}`} disabled={!dirty || saving} onClick={() => void save()}><Save size={12} /> {saving ? "Saving…" : "Save content"}</button>
                  </div>
                </div>
              )}
              {err && <div className="a-err-text">{err}</div>}
              {loadingKey ? <Spinner label="Loading content…" /> : value === null ? (
                <Empty title="Choose a section" sub="Pick a section on the left to edit its content." />
              ) : (
                <AutoField fieldKey={activeKey} value={value} onChange={(v) => setValue(v)} depth={0} />
              )}
            </div>
          </div>
        )}

        {tab === "pages" && (
          <div style={{ display: "grid", gridTemplateColumns: "260px minmax(0,1fr)", gap: 0 }}>
            <div style={{ borderRight: "1px solid var(--a-line-soft)", padding: "12px 10px" }}>
              <div className="a-eyebrow" style={{ padding: "0 8px 8px" }}>Inner pages</div>
              <div className="a-col" style={{ gap: 2 }}>
                {PAGE_KEYS.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => void loadKey(p.key)}
                    style={{ textAlign: "left", background: activeKey === p.key ? "var(--a-accent-soft)" : "none", border: "none", borderRadius: 6, padding: "7px 8px", cursor: "pointer", fontSize: 12.5, fontWeight: activeKey === p.key ? 700 : 600, color: activeKey === p.key ? "var(--a-accent-ink)" : "var(--a-ink)" }}
                  >
                    {p.label}
                    <span style={{ display: "block", fontSize: 10.5, fontWeight: 600, color: "var(--a-faint)", marginTop: 1 }}>{p.path}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="a-card-pad">
              {currentMeta && (
                <div className="a-row a-mb12" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div className="a-row" style={{ gap: 8 }}>
                      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 750 }}>{currentMeta.label}</h2>
                      {dirty && <Badge tone="amber">Unsaved changes</Badge>}
                    </div>
                    <div className="a-sub">{currentMeta.path}</div>
                  </div>
                  <div className="a-row">
                    <a className="a-btn sm" href={currentMeta.path} target="_blank" rel="noreferrer"><ExternalLink size={12} /> View page</a>
                    {dirty && <button className="a-btn sm" onClick={discard}><RotateCcw size={12} /> Discard</button>}
                    <button className={`a-btn sm teal ${saving ? "spin" : ""}`} disabled={!dirty || saving} onClick={() => void save()}><Save size={12} /> {saving ? "Saving…" : "Save content"}</button>
                  </div>
                </div>
              )}
              {loadingKey ? <Spinner label="Loading content…" /> : value === null ? (
                <Empty title="Choose a page" sub="Pick a page on the left." />
              ) : (
                <AutoField fieldKey={activeKey} value={value} onChange={(v) => setValue(v)} depth={0} />
              )}
            </div>
          </div>
        )}
      </div>

      <div className="a-card a-card-pad" style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12.5 }}>
        <Info size={15} style={{ color: "var(--a-info)", flex: "0 0 auto", marginTop: 2 }} />
        <div className="a-mut">
          <b style={{ color: "var(--a-ink)" }}>About emphasis and honesty:</b> wrapping words in <code>*asterisks*</code> renders them in serif italic (the house style). Quality certificates and global markets appear on the public site only from the fields you fill in — leave them empty rather than inventing approvals. Content saves refresh the public pages immediately.
        </div>
      </div>
      <style>{`@media (max-width: 900px) { .a-card > div[style*="260px"] { grid-template-columns: 1fr !important; } }`}</style>
    </>
  );
}
