"use client";

import React, { useEffect, useState } from "react";
import { Save, Info, Building2, Phone, Share2, Search, LayoutTemplate, PanelBottom, Wrench, ShieldCheck, RotateCcw } from "lucide-react";
import { api, useFetch, Spinner, useToast, Badge, Field, Switch } from "@/components/admin/AdminUI";

type Group = { key: string; value: Record<string, unknown>; updatedAt: string | null };
type Data = { groups: Group[]; meta: Record<string, { label: string; hint: string }>; canManage: boolean };

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  site: Building2, contact: Phone, social: Share2, seo: Search, header: LayoutTemplate, footer: PanelBottom, maintenance: Wrench,
};

export default function SettingsPage() {
  const { data, loading, error, reload } = useFetch<Data>("/api/admin/settings");
  return (
    <>
      <div className="a-page-head">
        <div>
          <h1 className="a-title">Global Settings</h1>
          <div className="a-sub">Company details, contact channels, social links, header and footer configuration, default SEO and maintenance mode.</div>
        </div>
      </div>
      {error && <div className="a-card a-card-pad" style={{ color: "var(--a-err)" }}>{error} <button className="a-btn sm" onClick={() => void reload()}>Retry</button></div>}
      {loading && !data && <div className="a-card"><Spinner label="Loading settings…" /></div>}
      {data && (
        <div className="a-col" style={{ gap: 16 }}>
          {data.groups.map((g) => (
            <GroupCard key={g.key} group={g} meta={data.meta[g.key]} canManage={data.canManage} onSaved={() => void reload(true)} />
          ))}
          <div className="a-card a-card-pad" style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12.5 }}>
            <ShieldCheck size={16} style={{ color: "var(--a-ok)", flex: "0 0 auto", marginTop: 1 }} />
            <div className="a-mut">
              <b style={{ color: "var(--a-ink)" }}>Credentials stay on the server.</b> Email delivery (Reset links, enquiry forwarding) is configured through server environment variables — never through this screen. No SMTP password, API key or webhook secret is ever stored in, or shown by, the admin panel. See the implementation report for the env var list.
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function GroupCard({ group, meta, canManage, onSaved }: { group: Group; meta: { label: string; hint: string }; canManage: boolean; onSaved: () => void }) {
  const { toast } = useToast();
  const [val, setVal] = useState<Record<string, unknown>>(group.value);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const Icon = ICONS[group.key] || Building2;

  useEffect(() => { setVal(group.value); setDirty(false); }, [group]);

  const set = (k: string, v: unknown) => { setVal((s) => ({ ...s, [k]: v })); setDirty(true); };

  const save = async () => {
    setSaving(true);
    const res = await api("/api/admin/settings", { method: "PUT", body: { key: group.key, value: val } });
    setSaving(false);
    if (!res.ok) { toast(res.error, "err"); return; }
    toast(`${meta.label} saved — the public site refreshes immediately.`);
    setDirty(false);
    onSaved();
  };

  return (
    <div className="a-card">
      <div className="a-card-head">
        <div>
          <h3 style={{ display: "flex", alignItems: "center", gap: 7 }}><Icon size={14} /> {meta.label} {dirty && <Badge tone="amber">Unsaved</Badge>}</h3>
          <div className="hint" style={{ marginTop: 2 }}>{meta.hint}</div>
        </div>
        {canManage && <button className={`a-btn sm teal ${saving ? "spin" : ""}`} disabled={!dirty || saving} onClick={() => void save()}><Save size={12} /> {saving ? "Saving…" : "Save"}</button>}
      </div>
      <div className="a-card-pad">
        <SettingsFields groupKey={group.key} value={val} onChange={set} disabled={!canManage} />
      </div>
    </div>
  );
}

function SettingsFields({ groupKey, value, onChange, disabled }: { groupKey: string; value: Record<string, unknown>; onChange: (k: string, v: unknown) => void; disabled: boolean }) {
  const entries = Object.entries(value);
  return (
    <div className="a-grid-2" style={{ gap: 14, maxWidth: 980 }}>
      {entries.map(([k, v]) => {
        const label = k.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
        if (typeof v === "boolean") {
          return (
            <div key={k} className="a-row" style={{ justifyContent: "space-between", gridColumn: "span 2", padding: "3px 0" }}>
              <span className="a-label">{label}</span>
              <Switch on={v} onChange={(nv) => onChange(k, nv)} label={label} />
            </div>
          );
        }
        if (Array.isArray(v)) {
          return (
            <Field key={k} label={label} hint="One item per line.">
              <textarea className="a-textarea" rows={Math.min(6, Math.max(2, v.length + 1))} disabled={disabled} value={(v as string[]).join("\n")} onChange={(e) => onChange(k, e.target.value.split("\n"))} />
            </Field>
          );
        }
        if (typeof v === "string") {
          const long = v.length > 80 || /description|tagline|statement|note|body|text|title/i.test(k);
          if (long) return <Field key={k} label={label}><textarea className="a-textarea" rows={2} disabled={disabled} value={v} onChange={(e) => onChange(k, e.target.value)} /></Field>;
          return <Field key={k} label={label}><input className="a-input" disabled={disabled} value={v} onChange={(e) => onChange(k, e.target.value)} /></Field>;
        }
        if (typeof v === "number") return <Field key={k} label={label}><input className="a-input" type="number" disabled={disabled} value={v} onChange={(e) => onChange(k, Number(e.target.value))} /></Field>;
        if (v && typeof v === "object") {
          return (
            <div key={k} style={{ gridColumn: "span 2", border: "1px solid var(--a-line-soft)", borderRadius: 8, padding: "10px 12px" }}>
              <div className="a-eyebrow" style={{ marginBottom: 8 }}>{label}</div>
              <div className="a-grid-2">
                {Object.entries(v as Record<string, unknown>).map(([k2, v2]) => (
                  <Field key={k2} label={k2.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase())}>
                    <input className="a-input sm" disabled={disabled} value={String(v2 ?? "")} onChange={(e) => onChange(k, { ...(v as object), [k2]: e.target.value })} />
                  </Field>
                ))}
              </div>
            </div>
          );
        }
        return null;
      })}
      {groupKey === "maintenance" && (
        <div className="a-card a-card-pad" style={{ gridColumn: "span 2", background: "var(--a-warn-soft)", borderColor: "#efdcb8", fontSize: 12.5, display: "flex", gap: 8 }}>
          <Info size={15} style={{ color: "var(--a-warn)", flex: "0 0 auto", marginTop: 1 }} />
          <div>When maintenance mode is enabled, visitors see a branded “temporarily unavailable” notice on public pages instead of the site. The admin panel stays fully accessible. Use it only during genuine maintenance.</div>
        </div>
      )}
    </div>
  );
}
