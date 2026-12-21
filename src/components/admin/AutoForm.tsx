"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, X, Search } from "lucide-react";
import { api, Modal, Spinner, useFetch, useToast, Switch } from "./AdminUI";

/* ------------------------------------------------------------------ */
/*  Recursive schema-driven editor for CMS content JSON.               */
/*  Renders typed inputs from the shape of each default value — no     */
/*  arbitrary HTML, no free-form JSON required for everyday edits.     */
/* ------------------------------------------------------------------ */

const IMAGE_KEY = /^(image|imageBg|imageThumb|photo|thumbnail|logo|favicon|ogImage|avatar|cover|src)$/i;

export type MediaAsset = { id: number; name: string; url: string; alt: string; title: string; mime: string };

export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const { data, loading } = useFetch<{ assets: MediaAsset[] }>(`/api/admin/media?kind=image${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  return (
    <Modal title="Choose an image" onClose={onClose} wide>
      <div className="a-searchbox" style={{ maxWidth: 320 }}>
        <Search size={13.5} />
        <input placeholder="Search the media library…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus aria-label="Search media" />
      </div>
      {loading && !data ? <Spinner /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8, maxHeight: 380, overflowY: "auto" }}>
          {(data?.assets || []).map((a) => (
            <button key={a.id} type="button" onClick={() => onPick(a.url)} style={{ border: "1px solid var(--a-line)", borderRadius: 7, overflow: "hidden", padding: 0, cursor: "pointer", background: "#fff", textAlign: "left" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.url} alt={a.alt || a.name} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" }} />
              <div style={{ padding: "5px 7px", fontSize: 10.5, color: "var(--a-mut)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.title || a.name}</div>
            </button>
          ))}
          {(data?.assets || []).length === 0 && <div className="a-mut" style={{ fontSize: 12.5, padding: 8 }}>No images in the library yet — upload from Media Library.</div>}
        </div>
      )}
      <p className="a-hint">Images come from the Media Library. Upload new files there first, then pick them here.</p>
    </Modal>
  );
}

export function ImageField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <div className="a-row" style={{ gap: 6 }}>
        {value && (
          <span style={{ width: 44, height: 33, borderRadius: 5, overflow: "hidden", border: "1px solid var(--a-line)", flex: "0 0 auto", background: "#eef1f4" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </span>
        )}
        <input className="a-input sm" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or https://…" />
        <button type="button" className="a-btn sm" onClick={() => setPick(true)}><ImageIcon size={12} /> Pick</button>
      </div>
      {hint && <span className="a-hint">{hint}</span>}
      {pick && <MediaPicker onClose={() => setPick(false)} onPick={(u) => { onChange(u); setPick(false); }} />}
    </div>
  );
}

function StringList({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="a-col" style={{ gap: 5 }}>
      {value.map((v, i) => (
        <div key={i} className="a-row" style={{ gap: 5 }}>
          <input className="a-input sm" value={v} onChange={(e) => { const n = [...value]; n[i] = e.target.value; onChange(n); }} />
          <button type="button" className="a-icobtn" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove item"><X size={13} /></button>
        </div>
      ))}
      <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange([...value, ""])}><Plus size={12} /> Add item</button>
    </div>
  );
}

/** Heuristic: strings that look like long-form copy get a textarea */
function isLongText(key: string, v: string) {
  return v.length > 90 || /\b(body|description|lead|summary|disclosure|paragraph|note|text|quote|answer|excerpt|intro)\b/i.test(key);
}

/** `*word*` ⇒ serif italic emphasis (rendered on the public site) */
function EmphHint({ value }: { value: string }) {
  if (!/\*[^*]+\*/.test(value)) return null;
  return <span className="a-hint">Wrap words in *asterisks* for serif-italic emphasis, e.g. “Advancing *Pharmaceutical* Connections”.</span>;
}

export function AutoField({ fieldKey, value, onChange, depth = 0 }: { fieldKey: string; value: unknown; onChange: (v: unknown) => void; depth?: number }) {
  const [open, setOpen] = useState(depth === 0);
  const label = useMemo(() => prettyName(fieldKey), [fieldKey]);

  if (typeof value === "string") {
    if (IMAGE_KEY.test(fieldKey)) return <ImageField label={label} value={value} onChange={onChange} />;
    if (value.length > 400 || (isLongText(fieldKey, value) && value.includes("\n"))) {
      return (
        <div className="a-field">
          <span className="a-label">{label}</span>
          <textarea className="a-textarea" rows={Math.min(7, Math.max(2, Math.ceil(value.length / 70)))} value={value} onChange={(e) => onChange(e.target.value)} />
          <EmphHint value={value} />
        </div>
      );
    }
    if (isLongText(fieldKey, value)) {
      return (
        <div className="a-field">
          <span className="a-label">{label}</span>
          <textarea className="a-textarea" rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
          <EmphHint value={value} />
        </div>
      );
    }
    return (
      <div className="a-field">
        <span className="a-label">{label}</span>
        <input className="a-input" value={value} onChange={(e) => onChange(e.target.value)} />
        <EmphHint value={value} />
      </div>
    );
  }
  if (typeof value === "number") {
    return (
      <div className="a-field">
        <span className="a-label">{label}</span>
        <input className="a-input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
      </div>
    );
  }
  if (typeof value === "boolean") {
    return (
      <div className="a-row" style={{ justifyContent: "space-between", padding: "4px 0" }}>
        <span className="a-label">{label}</span>
        <Switch on={value} onChange={onChange as (v: boolean) => void} label={label} />
      </div>
    );
  }
  if (Array.isArray(value)) {
    const allStrings = value.every((x) => typeof x === "string");
    return (
      <div style={{ border: "1px solid var(--a-line-soft)", borderRadius: 8, padding: "9px 11px 11px" }}>
        <button type="button" className="a-row" style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0, gap: 5, justifyContent: "space-between" }} onClick={() => setOpen(!open)}>
          <span className="a-label" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>{open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}{label} <span className="opt" style={{ fontWeight: 550, color: "var(--a-faint)" }}>{value.length} item{value.length === 1 ? "" : "s"}</span></span>
        </button>
        {open && (
          <div className="a-col" style={{ gap: 8, marginTop: 8 }}>
            {allStrings ? (
              <StringList value={value as string[]} onChange={onChange} />
            ) : (
              <>
                {(value as unknown[]).map((item, i) => (
                  <div key={i} style={{ border: "1px solid var(--a-line)", borderRadius: 8, padding: "10px 11px", background: "#fbfcfd" }}>
                    <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
                      <span className="a-eyebrow">Item {i + 1}</span>
                      <div className="a-row" style={{ gap: 2 }}>
                        <button type="button" className="a-icobtn" disabled={i === 0} onClick={() => { const n = [...value]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }} aria-label="Move up"><ArrowUp size={13} /></button>
                        <button type="button" className="a-icobtn" disabled={i === value.length - 1} onClick={() => { const n = [...value]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); }} aria-label="Move down"><ArrowDown size={13} /></button>
                        <button type="button" className="a-icobtn" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove item"><Trash2 size={13} /></button>
                      </div>
                    </div>
                    <div className="a-col" style={{ gap: 9 }}>
                      {Object.entries(item as Record<string, unknown>).map(([k, v]) => (
                        <AutoField key={k} fieldKey={k} value={v} depth={depth + 1} onChange={(nv) => { const n = [...value]; n[i] = { ...(item as object), [k]: nv }; onChange(n); }} />
                      ))}
                    </div>
                  </div>
                ))}
                {value.length < 60 && (
                  <button
                    type="button"
                    className="a-btn sm"
                    style={{ alignSelf: "flex-start" }}
                    onClick={() => {
                      const template = value.length ? Object.fromEntries(Object.entries(value[value.length - 1] as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? "" : typeof v === "number" ? 0 : typeof v === "boolean" ? false : Array.isArray(v) ? [] : v])) : {};
                      onChange([...value, template]);
                    }}
                  >
                    <Plus size={12} /> Add item
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    );
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    const isRoot = depth === 0;
    return (
      <div style={{ border: isRoot ? "none" : "1px solid var(--a-line-soft)", borderRadius: 8, padding: isRoot ? 0 : "9px 11px 11px" }}>
        {!isRoot && (
          <button type="button" className="a-row" style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0, gap: 5 }} onClick={() => setOpen(!open)}>
            <span className="a-label" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>{open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}{label}</span>
          </button>
        )}
        {open && (
          <div className="a-col" style={{ gap: 11, marginTop: isRoot ? 0 : 8 }}>
            {entries.map(([k, v]) => (
              <AutoField key={k} fieldKey={k} value={v} depth={depth + 1} onChange={(nv) => onChange({ ...(value as object), [k]: nv })} />
            ))}
          </div>
        )}
      </div>
    );
  }
  // null or unknown — leave untouched
  return (
    <div className="a-field">
      <span className="a-label">{label}</span>
      <input className="a-input" value={value == null ? "" : String(value)} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function prettyName(k: string): string {
  const map: Record<string, string> = {
    hero: "Hero", cta: "Call to action", ctaPrimary: "Primary CTA label", ctaSecondary: "Secondary CTA label",
    metaLabel: "Section meta label", metaNote: "Meta note", leadEmphasis: "Lead emphasis", topRightLine1: "Top-right line 1",
    topRightLine2: "Top-right line 2", verticalLabel: "Vertical label", sealText: "Seal text", readTime: "Read time",
    imageAlt: "Image alt text", ogImage: "OG image", seoTitle: "SEO title", disclaimer: "Disclaimer",
    disclosureTitle: "Disclosure title", imageBadge: "Image badge", imageCaption: "Image caption",
    scrollHint: "Scroll hint", railLabel: "Rail label", railRight: "Rail right note", coverageNote: "Coverage note",
    sideNote: "Side note", thumbNote: "Thumb note", linkLabel: "Link label", linkHref: "Link href", fileUrl: "File URL",
  };
  if (map[k]) return map[k];
  return k.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
}
