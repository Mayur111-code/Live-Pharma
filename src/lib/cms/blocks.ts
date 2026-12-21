import "server-only";
import { str } from "./api";
import { parseJson } from "./db";

/** Structured block types — no arbitrary HTML. Every block is validated against its shape. */
export type Block =
  | { type: "heading"; id: string; text: string; level: 1 | 2 | 3 }
  | { type: "paragraph"; id: string; text: string }
  | { type: "imageText"; id: string; title: string; text: string; image: string; imageAlt: string; layout: "left" | "right" }
  | { type: "list"; id: string; title: string; items: string[] }
  | { type: "cards"; id: string; items: { title: string; text: string }[] }
  | { type: "quote"; id: string; text: string }
  | { type: "cta"; id: string; title: string; text: string; label: string; href: string }
  | { type: "faq"; id: string; items: { q: string; a: string }[] };

export function sanitizeBlock(raw: unknown): Block | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  const id = str(b.id, 24) || Math.random().toString(36).slice(2, 10);
  const type = str(b.type, 20);
  switch (type) {
    case "heading": {
      const text = str(b.text, 200);
      if (!text) return null;
      return { type, id, text, level: ([1, 2, 3].includes(Number(b.level)) ? Number(b.level) : 2) as 1 | 2 | 3 };
    }
    case "paragraph": {
      const text = str(b.text, 4000);
      return text ? { type, id, text } : null;
    }
    case "imageText": {
      const title = str(b.title, 200);
      const text = str(b.text, 3000);
      if (!title && !text) return null;
      return { type, id, title, text, image: str(b.image, 500), imageAlt: str(b.imageAlt, 300), layout: b.layout === "left" ? "left" : "right" };
    }
    case "list": {
      const items = Array.isArray(b.items) ? (b.items as unknown[]).map((x) => str(x, 300)).filter(Boolean).slice(0, 20) : [];
      const title = str(b.title, 200);
      return items.length || title ? { type, id, title, items } : null;
    }
    case "cards": {
      const items = Array.isArray(b.items)
        ? (b.items as unknown[])
            .map((x) => {
              const c = x as Record<string, unknown>;
              return { title: str(c?.title, 120), text: str(c?.text, 600) };
            })
            .filter((c) => c.title || c.text)
            .slice(0, 12)
        : [];
      return items.length ? { type, id, items } : null;
    }
    case "quote": {
      const text = str(b.text, 600);
      return text ? { type, id, text } : null;
    }
    case "cta": {
      const title = str(b.title, 200);
      const label = str(b.label, 60);
      const href = str(b.href, 300) || "/contact";
      if (!title && !label) return null;
      return { type, id, title, text: str(b.text, 400), label: label || "Contact us", href: href.startsWith("/") || href.startsWith("https://") || href.startsWith("mailto:") || href.startsWith("tel:") ? href : "/contact" };
    }
    case "faq": {
      const items = Array.isArray(b.items)
        ? (b.items as unknown[])
            .map((x) => {
              const c = x as Record<string, unknown>;
              return { q: str(c?.q, 300), a: str(c?.a, 1200) };
            })
            .filter((c) => c.q && c.a)
            .slice(0, 20)
        : [];
      return items.length ? { type, id, items } : null;
    }
    default:
      return null;
  }
}


export function hydratePage(row: Record<string, unknown>) {
  return {
    ...row,
    blocks_draft: parseJson<Block[]>(row.blocks_draft as string, []),
    blocks_published: parseJson<Block[]>(row.blocks_published as string, []),
    metaTitle: row.meta_title ?? "",
    metaDescription: row.meta_description ?? "",
    canonical: row.canonical ?? "",
    ogTitle: row.og_title ?? "",
    ogDescription: row.og_description ?? "",
    ogImage: row.og_image ?? "",
    noindex: !!row.noindex,
    has_draft: !!row.has_draft,
  };
}
