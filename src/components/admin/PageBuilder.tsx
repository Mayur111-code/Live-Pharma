"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Trash2, ArrowUp, ArrowDown, GripVertical, Type, AlignLeft, Image as ImageIcon, List, LayoutGrid, Quote, MousePointerClick, HelpCircle } from "lucide-react";
import { Field } from "./AdminUI";
import { ImageField } from "./AutoForm";

export type Block =
  | { type: "heading"; id: string; text: string; level: 1 | 2 | 3 }
  | { type: "paragraph"; id: string; text: string }
  | { type: "imageText"; id: string; title: string; text: string; image: string; imageAlt: string; layout: "left" | "right" }
  | { type: "list"; id: string; title: string; items: string[] }
  | { type: "cards"; id: string; items: { title: string; text: string }[] }
  | { type: "quote"; id: string; text: string }
  | { type: "cta"; id: string; title: string; text: string; label: string; href: string }
  | { type: "faq"; id: string; items: { q: string; a: string }[] };

const BLOCK_TYPES: { type: Block["type"]; label: string; desc: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { type: "heading", label: "Heading", desc: "H1–H3 section heading", icon: Type },
  { type: "paragraph", label: "Paragraph", desc: "Body copy", icon: AlignLeft },
  { type: "imageText", label: "Image + text", desc: "Two-column feature", icon: ImageIcon },
  { type: "list", label: "List", desc: "Numbered points", icon: List },
  { type: "cards", label: "Card grid", desc: "2–3 column cards", icon: LayoutGrid },
  { type: "quote", label: "Quote", desc: "Pull quote", icon: Quote },
  { type: "cta", label: "Call to action", desc: "Banner with button", icon: MousePointerClick },
  { type: "faq", label: "FAQ", desc: "Question & answer list", icon: HelpCircle },
];

export function newBlock(type: Block["type"]): Block {
  const id = Math.random().toString(36).slice(2, 10);
  switch (type) {
    case "heading": return { type, id, text: "", level: 2 };
    case "paragraph": return { type, id, text: "" };
    case "imageText": return { type, id, title: "", text: "", image: "", imageAlt: "", layout: "right" };
    case "list": return { type, id, title: "", items: [""] };
    case "cards": return { type, id, items: [{ title: "", text: "" }, { title: "", text: "" }] };
    case "quote": return { type, id, text: "" };
    case "cta": return { type, id, title: "", text: "", label: "Request a Quote", href: "/request-a-quote" };
    case "faq": return { type, id, items: [{ q: "", a: "" }] };
  }
}

function blockSummary(b: Block): string {
  switch (b.type) {
    case "heading": return b.text || "Untitled heading";
    case "paragraph": return b.text.slice(0, 70) || "Empty paragraph";
    case "imageText": return b.title || "Image + text";
    case "list": return `${b.title || "List"} · ${b.items.length} items`;
    case "cards": return `${b.items.length} cards`;
    case "quote": return b.text.slice(0, 60) || "Quote";
    case "cta": return b.title || "CTA";
    case "faq": return `${b.items.length} questions`;
  }
}

function blockLabel(b: Block): string {
  return BLOCK_TYPES.find((t) => t.type === b.type)?.label || b.type;
}

/** Simple string-array editor */
function Arr({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <div className="a-col" style={{ gap: 5 }}>
      {value.map((v, i) => (
        <div key={i} className="a-row" style={{ gap: 5 }}>
          <input className="a-input sm" value={v} placeholder={placeholder} onChange={(e) => { const n = [...value]; n[i] = e.target.value; onChange(n); }} />
          <button type="button" className="a-icobtn" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={13} /></button>
        </div>
      ))}
      <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange([...value, ""])}><Plus size={12} /> Add</button>
    </div>
  );
}

function BlockFields({ b, onChange }: { b: Block; onChange: (b: Block) => void }) {
  switch (b.type) {
    case "heading":
      return (
        <>
          <Field label="Heading text"><input className="a-input" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>
          <Field label="Level"><select className="a-select" value={b.level} onChange={(e) => onChange({ ...b, level: Number(e.target.value) as 1 | 2 | 3 })}><option value={1}>H1 — page title</option><option value={2}>H2 — section</option><option value={3}>H3 — sub-section</option></select></Field>
        </>
      );
    case "paragraph":
      return <Field label="Text"><textarea className="a-textarea" rows={4} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>;
    case "imageText":
      return (
        <>
          <Field label="Title"><input className="a-input" value={b.title} onChange={(e) => onChange({ ...b, title: e.target.value })} /></Field>
          <Field label="Body text"><textarea className="a-textarea" rows={4} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>
          <ImageField label="Image" value={b.image} onChange={(v) => onChange({ ...b, image: v })} />
          <Field label="Image alt text" optional><input className="a-input" value={b.imageAlt} onChange={(e) => onChange({ ...b, imageAlt: e.target.value })} /></Field>
          <Field label="Image position"><select className="a-select" value={b.layout} onChange={(e) => onChange({ ...b, layout: e.target.value as "left" | "right" })}><option value="right">Right of text</option><option value="left">Left of text</option></select></Field>
        </>
      );
    case "list":
      return (
        <>
          <Field label="Title" optional><input className="a-input" value={b.title} onChange={(e) => onChange({ ...b, title: e.target.value })} /></Field>
          <div className="a-field"><span className="a-label">Items</span><Arr value={b.items} onChange={(v) => onChange({ ...b, items: v })} placeholder="List item" /></div>
        </>
      );
    case "cards":
      return (
        <>
          {b.items.map((c, i) => (
            <div key={i} style={{ border: "1px solid var(--a-line-soft)", borderRadius: 7, padding: 9 }}>
              <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
                <span className="a-eyebrow">Card {i + 1}</span>
                <button type="button" className="a-icobtn" onClick={() => onChange({ ...b, items: b.items.filter((_, j) => j !== i) })} aria-label="Remove card"><Trash2 size={12} /></button>
              </div>
              <div className="a-col" style={{ gap: 6 }}>
                <input className="a-input sm" placeholder="Card title" value={c.title} onChange={(e) => { const n = [...b.items]; n[i] = { ...n[i], title: e.target.value }; onChange({ ...b, items: n }); }} />
                <textarea className="a-textarea" rows={2} placeholder="Card text" value={c.text} onChange={(e) => { const n = [...b.items]; n[i] = { ...n[i], text: e.target.value }; onChange({ ...b, items: n }); }} />
              </div>
            </div>
          ))}
          {b.items.length < 12 && <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange({ ...b, items: [...b.items, { title: "", text: "" }] })}><Plus size={12} /> Add card</button>}
        </>
      );
    case "quote":
      return <Field label="Quote text"><textarea className="a-textarea" rows={3} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>;
    case "cta":
      return (
        <>
          <Field label="Title"><input className="a-input" value={b.title} onChange={(e) => onChange({ ...b, title: e.target.value })} /></Field>
          <Field label="Supporting text" optional><input className="a-input" value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} /></Field>
          <div className="a-grid-2">
            <Field label="Button label"><input className="a-input" value={b.label} onChange={(e) => onChange({ ...b, label: e.target.value })} /></Field>
            <Field label="Button link" hint="Internal path (/contact) or https:// URL"><input className="a-input" value={b.href} onChange={(e) => onChange({ ...b, href: e.target.value })} /></Field>
          </div>
        </>
      );
    case "faq":
      return (
        <>
          {b.items.map((f, i) => (
            <div key={i} style={{ border: "1px solid var(--a-line-soft)", borderRadius: 7, padding: 9 }}>
              <div className="a-row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
                <span className="a-eyebrow">Question {i + 1}</span>
                <button type="button" className="a-icobtn" onClick={() => onChange({ ...b, items: b.items.filter((_, j) => j !== i) })} aria-label="Remove question"><Trash2 size={12} /></button>
              </div>
              <div className="a-col" style={{ gap: 6 }}>
                <input className="a-input sm" placeholder="Question" value={f.q} onChange={(e) => { const n = [...b.items]; n[i] = { ...n[i], q: e.target.value }; onChange({ ...b, items: n }); }} />
                <textarea className="a-textarea" rows={2} placeholder="Answer" value={f.a} onChange={(e) => { const n = [...b.items]; n[i] = { ...n[i], a: e.target.value }; onChange({ ...b, items: n }); }} />
              </div>
            </div>
          ))}
          {b.items.length < 20 && <button type="button" className="a-btn sm" style={{ alignSelf: "flex-start" }} onClick={() => onChange({ ...b, items: [...b.items, { q: "", a: "" }] })}><Plus size={12} /> Add question</button>}
        </>
      );
  }
}

export default function BlockEditor({ blocks, onChange }: { blocks: Block[]; onChange: (b: Block[]) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const n = [...blocks];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  const dropOn = (target: number) => {
    if (dragIdx === null || dragIdx === target) { setDragIdx(null); return; }
    const n = [...blocks];
    const [moved] = n.splice(dragIdx, 1);
    n.splice(target, 0, moved);
    onChange(n);
    setDragIdx(null);
  };

  return (
    <div className="a-col" style={{ gap: 8 }}>
      {blocks.length === 0 && (
        <div className="a-empty" style={{ padding: "30px 16px", border: "1.5px dashed var(--a-line)", borderRadius: 8 }}>
          <div className="ge">Empty page</div>
          <div style={{ fontSize: 12.5 }}>Add structured sections below — headings, copy, images, cards, FAQs and CTAs.</div>
        </div>
      )}
      {blocks.map((b, i) => {
        const Icon = BLOCK_TYPES.find((t) => t.type === b.type)?.icon || Type;
        const open = openId === b.id;
        return (
          <div key={b.id} className={`a-block ${open ? "open" : ""}`} draggable onDragStart={() => setDragIdx(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(i)} style={{ opacity: dragIdx === i ? 0.45 : 1 }}>
            <div className="a-block-head" onClick={() => setOpenId(open ? null : b.id)}>
              <span className="grip" title="Drag to reorder" onClick={(e) => e.stopPropagation()}><GripVertical size={14} /></span>
              <Icon size={13} />
              <span className="t">{blockLabel(b)}</span>
              <span className="s">{blockSummary(b)}</span>
              <div className="a-row" style={{ gap: 2 }} onClick={(e) => e.stopPropagation()}>
                <button type="button" className="a-icobtn" style={{ width: 24, height: 24 }} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={13} /></button>
                <button type="button" className="a-icobtn" style={{ width: 24, height: 24 }} disabled={i === blocks.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={13} /></button>
                <button type="button" className="a-icobtn" style={{ width: 24, height: 24 }} onClick={() => onChange(blocks.filter((x) => x.id !== b.id))} aria-label="Remove block"><Trash2 size={13} /></button>
                <button type="button" className="a-icobtn" style={{ width: 24, height: 24 }} onClick={() => setOpenId(open ? null : b.id)} aria-label={open ? "Collapse" : "Expand"}>{open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
              </div>
            </div>
            {open && (
              <div className="a-block-body">
                <BlockFields b={b} onChange={(nb) => onChange(blocks.map((x) => (x.id === b.id ? nb : x)))} />
              </div>
            )}
          </div>
        );
      })}

      <div style={{ position: "relative", marginTop: 2 }}>
        <button type="button" className="a-btn teal" onClick={() => setAddOpen(!addOpen)}><Plus size={14} /> Add block</button>
        {addOpen && (
          <div className="a-pop" style={{ left: 0, right: "auto", top: "calc(100% + 6px)", width: 320, padding: 6 }}>
            {BLOCK_TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.type}
                  type="button"
                  className="a-pop-item"
                  style={{ width: "100%", background: "none", border: "none", borderBottom: "1px solid var(--a-line-soft)", textAlign: "left", alignItems: "center" }}
                  onClick={() => { const nb = newBlock(t.type); onChange([...blocks, nb]); setOpenId(nb.id); setAddOpen(false); }}
                >
                  <span style={{ width: 28, height: 28, borderRadius: 6, background: "#eef1f4", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--a-ink-2)", flex: "0 0 auto" }}><Icon size={14} /></span>
                  <span><b style={{ fontSize: 12.5 }}>{t.label}</b><span style={{ display: "block", fontSize: 11, color: "var(--a-faint)" }}>{t.desc}</span></span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
