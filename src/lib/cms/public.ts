import "server-only";
import { connectDb, parseJson, now } from "./db";
import { CONTENT_DEFAULTS, SETTINGS_DEFAULTS } from "./content-registry";
import { ensureSeed } from "./seed";
import { Setting, SiteContent, Category, Product, BlogPost, NavItem, Page } from "./models";
import type { Product as PublicProduct, ProductCategory, CategorySlug } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Public (website-facing) data access — MongoDB.                     */
/*  Reads ONLY published/live rows — drafts never leak to the site.    */
/* ------------------------------------------------------------------ */

let readyPromise: Promise<void> | null = null;
function ready(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      try {
        await connectDb();
        await ensureSeed();
      } catch (e) {
        console.error("[cms] ensureSeed failed", e);
      }
    })();
  }
  return readyPromise;
}

export async function getSettings<T = Record<string, unknown>>(key: string): Promise<T> {
  await ready();
  const row = await Setting.findById(key).select("value").exec();
  const stored = parseJson<unknown>(row?.value as string | undefined, undefined);
  const make = SETTINGS_DEFAULTS[key];
  if (!make) return ((stored ?? {}) as T);
  const base = make() as T;
  if (stored === undefined || stored === null) return base;
  return mergeStored<T>(base, stored);
}

/* Deep-merge stored settings over factory defaults so partial rows can't crash pages. */
function mergeStored<T>(base: T, stored: unknown): T {
  if (!base || typeof base !== "object" || Array.isArray(base) || !stored || typeof stored !== "object" || Array.isArray(stored)) {
    return stored as T;
  }
  const b = base as Record<string, unknown>;
  const s = stored as Record<string, unknown>;
  const out: Record<string, unknown> = { ...b };
  for (const k of Object.keys(s)) {
    out[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && s[k] && typeof s[k] === "object" && !Array.isArray(s[k])
      ? mergeStored(b[k], s[k])
      : s[k];
  }
  return out as T;
}

/* Plain-object check for the defensive merge below. */
function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/**
 * Deep-merge stored content over its factory default.
 * A partial save (missing keys) can therefore never crash a public page — any
 * field the editor did not store falls back to the seeded default. Arrays are
 * replaced wholesale (an empty list is a valid editorial choice), objects merge.
 */
function mergeContent<T>(base: T, stored: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(stored)) return (stored === undefined ? base : (stored as T));
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(stored)) {
    const b = (base as Record<string, unknown>)[k];
    const s = stored[k];
    out[k] = isPlainObject(b) && isPlainObject(s) ? mergeContent(b, s) : s;
  }
  return out as T;
}

export async function getContent<T>(key: string): Promise<T> {
  await ready();
  const row = await SiteContent.findById(key).select("value").exec();
  const stored = parseJson<unknown>(row?.value as string | undefined, undefined);
  const make = CONTENT_DEFAULTS[key];
  if (!make) return (stored ?? {}) as T;
  const base = make() as T;
  if (stored === undefined || stored === null) return base;
  return mergeContent(base, stored);
}

/* ------------------------- site settings ------------------------- */
export type SiteSettings = {
  name: string;
  shortName: string;
  legalName: string;
  developerName: string;
  developerLine: string;
  tagline: string;
  description: string;
};

export type ContactSettings = {
  email: string;
  salesEmail: string;
  supportEmail: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappDisplay: string;
  hours: string;
  addressLines: string[];
  city: string;
  country: string;
  placeholder: boolean;
};

export type SeoSettings = {
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  defaultOgImage: string;
  keywords: string[];
  index: boolean;
  follow: boolean;
  sitemapEnabled: boolean;
  gaId: string;
};

export const siteSettings = () => getSettings<SiteSettings>("site");
export const contactSettings = () => getSettings<ContactSettings>("contact");
export const seoSettings = () => getSettings<SeoSettings>("seo");
export const headerSettings = () => getSettings<{ ctaLabel: string; ctaHref: string; ctaVisible: boolean }>("header");
export const footerSettings = () => getSettings<{ tagline: string; copyrightNote: string }>("footer");
export const maintenanceSettings = () => getSettings<{ enabled: boolean; title: string; body: string }>("maintenance");
export const socialSettings = () => getSettings<Record<string, string>>("social");

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.livepharma.in").replace(/\/$/, "");
}

/* ------------------------- categories ------------------------- */
export type DbCategory = {
  id: number;
  slug: string;
  sort: number;
  idx: string;
  code: string;
  name: string;
  display: string;
  tagline: string;
  summary: string;
  description: string;
  image: string;
  image_alt: string;
  examples: string;
  families: string;
  notes: string;
  active: number;
};

export async function publicCategories(): Promise<ProductCategory[]> {
  await ready();
  const rows = (await Category.find({ active: 1 }).sort({ sort: 1, _id: 1 }).exec()) as unknown as DbCategory[];
  return rows.map((r) => ({
    slug: r.slug as CategorySlug,
    index: r.idx,
    code: r.code,
    name: r.name,
    display: r.display,
    tagline: r.tagline,
    summary: r.summary,
    description: parseJson<string[]>(r.description, []),
    image: r.image,
    imageAlt: r.image_alt,
    examples: parseJson<string[]>(r.examples, []),
    families: parseJson<string[]>(r.families, []),
    notes: parseJson<string[]>(r.notes, []),
  }));
}

/* ------------------------- products ------------------------- */
export type DbProduct = {
  id: string;
  name: string;
  code: string | null;
  category: string;
  family: string;
  meta: string | null;
  descriptors: string;
  summary: string | null;
  body: string | null;
  grade: string | null;
  applications: string;
  documents: string;
  image: string | null;
  image_alt: string | null;
  gallery: string;
  related: string;
  seo_title: string | null;
  seo_description: string | null;
  canonical: string | null;
  status: string;
  featured: number;
  sort: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export async function publicProducts(): Promise<PublicProduct[]> {
  await ready();
  const rows = (await Product.find({ status: "published" }).sort({ sort: 1, name: 1 }).exec()) as unknown as DbProduct[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category as CategorySlug,
    family: r.family,
    meta: r.meta ?? undefined,
    descriptors: parseJson<string[]>(r.descriptors, []),
    featured: !!r.featured,
  }));
}

export async function publicProductCount(): Promise<number> {
  await ready();
  return Product.countDocuments({ status: "published" });
}

/* ------------------------- blog / resources ------------------------- */
export type DbPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  tags: string;
  author: string;
  cover_image: string | null;
  cover_alt: string | null;
  intro: string | null;
  sections: string;
  takeaway: string | null;
  read_time: string | null;
  status: string;
  published_at: string | null;
  scheduled_for: string | null;
  meta_title: string | null;
  meta_description: string | null;
  og_image: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicPost = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  date: string;
  image: { src: string; alt: string };
  intro: string;
  author: string;
  tags: string[];
  sections: { heading: string; body: string }[];
  takeaway: string;
  seo: { title: string; description: string; ogImage: string };
};

function postVis(moment: string) {
  // published status with scheduled_for in future -> not visible yet
  if (!moment) return false;
  return new Date(moment).getTime() <= Date.now();
}

export function rowToPost(r: DbPost): PublicPost {
  return {
    slug: r.slug,
    category: r.category,
    title: r.title,
    excerpt: r.excerpt ?? "",
    readTime: r.read_time ?? "",
    date: r.published_at ?? r.scheduled_for ?? r.created_at,
    image: { src: r.cover_image || "/images/glassware-dark.jpg", alt: r.cover_alt || r.title },
    intro: r.intro ?? "",
    author: r.author,
    tags: parseJson<string[]>(r.tags, []),
    sections: parseJson<{ heading: string; body: string }[]>(r.sections, []),
    takeaway: r.takeaway ?? "",
    seo: { title: r.meta_title || r.title, description: r.meta_description || r.excerpt || "", ogImage: r.og_image || r.cover_image || "" },
  };
}

const visiblePostFilter = (nowIso: string) => ({
  $or: [
    { status: "published" },
    {
      status: "scheduled",
      scheduled_for: { $type: "string", $gt: "", $lte: nowIso },
    },
  ],
});

export async function publicPosts(): Promise<PublicPost[]> {
  await ready();
  const rows = (await BlogPost.find(visiblePostFilter(new Date().toISOString())).exec()) as unknown as DbPost[];
  // ORDER BY COALESCE(published_at, scheduled_for, created_at) DESC — done in JS
  // (dataset is small; keeps semantics identical to the SQL version).
  rows.sort((a, b) => {
    const da = a.published_at ?? a.scheduled_for ?? a.created_at ?? "";
    const db = b.published_at ?? b.scheduled_for ?? b.created_at ?? "";
    return db.localeCompare(da);
  });
  return rows.filter((r) => postVis(r.published_at ?? r.scheduled_for ?? r.created_at)).map(rowToPost);
}

export async function publicPostBySlug(slug: string): Promise<PublicPost | null> {
  await ready();
  const r = (await BlogPost.findOne({ slug, ...visiblePostFilter(new Date().toISOString()) }).exec()) as unknown as DbPost | null;
  if (!r) return null;
  if (r.scheduled_for && new Date(r.scheduled_for).getTime() > Date.now()) return null;
  return rowToPost(r);
}

/* ------------------------- navigation ------------------------- */
export type NavRow = { id: number; location: string; label: string; href: string; note: string | null; heading: string | null; mega: string; sort: number; visible: number };

export async function navRows(location: string): Promise<NavRow[]> {
  await ready();
  return (await NavItem.find({ location, visible: 1 }).sort({ sort: 1, _id: 1 }).exec()) as unknown as NavRow[];
}

/* ------------------------- custom pages ------------------------- */
export type DbPage = {
  id: number;
  slug: string;
  path: string | null;
  title: string;
  kind: string;
  blocks_draft: string;
  blocks_published: string;
  has_draft: number;
  status: string;
  meta_title: string | null;
  meta_description: string | null;
  canonical: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  noindex: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};

export async function publicPageBySlug(slug: string): Promise<DbPage | null> {
  await ready();
  const r = (await Page.findOne({ slug, status: "published" }).exec()) as unknown as DbPage | null;
  return r ?? null;
}

export async function publicPages(): Promise<DbPage[]> {
  await ready();
  return (await Page.find({ status: "published" }).sort({ _id: 1 }).exec()) as unknown as DbPage[];
}

export { now };

/* ------------------------- SEO overrides ------------------------- */
export type SeoOverride = { title?: string; description?: string; canonical?: string; ogTitle?: string; ogDescription?: string; ogImage?: string; noindex?: boolean };

export async function seoOverrides(): Promise<Record<string, SeoOverride>> {
  await ready();
  const row = await Setting.findById("seoPages").select("value").exec();
  return row ? parseJson<Record<string, SeoOverride>>(row.value as string, {}) : {};
}

/** Build merged page metadata: built-in defaults ← admin override (per-path). */
export async function pageMeta(
  path: string,
  fallback: { title: string; description: string }
): Promise<{
  title: string;
  description: string;
  canonical?: string;
  openGraph: { title: string; description: string; images?: { url: string }[] };
  robots?: { index: boolean; follow: boolean };
}> {
  const o = (await seoOverrides())[path] || {};
  const title = o.title || fallback.title;
  const description = o.description || fallback.description;
  const ogTitle = o.ogTitle || title;
  const ogDescription = o.ogDescription || description;
  const img = o.ogImage || "";
  return {
    title,
    description,
    canonical: o.canonical || undefined,
    openGraph: { title: ogTitle, description: ogDescription, ...(img ? { images: [{ url: img }] } : {}) },
    ...(o.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
