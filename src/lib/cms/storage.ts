import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { mediaDir, connectDb, now, containsRegex } from "./db";
import { Media, Product, Category, BlogPost, Page, SiteContent, Setting, NavItem, nextId } from "./models";

export const ALLOWED_IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"];
export const ALLOWED_DOC_MIME = ["application/pdf"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_DOC_BYTES = 15 * 1024 * 1024; // 15 MB

export function imagekitConfigured(): boolean {
  return !!(process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_URL_ENDPOINT);
}

/** True when a URL belongs to the configured ImageKit URL endpoint. */
export function isImagekitUrl(url: string): boolean {
  const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "").replace(/\/+$/, "");
  if (!endpoint || !url) return false;
  return url === endpoint || url.startsWith(`${endpoint}/`);
}

function safeName(original: string): string {
  const ext = path.extname(original).toLowerCase().slice(0, 10).replace(/[^.a-z0-9]/g, "");
  const base = path
    .basename(original, path.extname(original))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const stamp = Date.now().toString(36);
  const rand = crypto.randomBytes(3).toString("hex");
  return `${base || "file"}-${stamp}-${rand}${ext || ""}`;
}

export type UploadResult = { name: string; url: string; provider: "imagekit" | "local"; fileId?: string; size: number; mime: string };

/**
 * Upload a file buffer to ImageKit through the server-authorized upload flow
 * (private key stays on the server; unique filename; fileId + URL returned
 * for the database record). Local-disk storage is never used for new uploads.
 * Image binaries are never stored in MongoDB — only their URL/fileId/metadata.
 */
export async function storeFile(buf: Buffer, originalName: string, mime: string, folder = "/live-pharma"): Promise<UploadResult> {
  if (!imagekitConfigured()) {
    throw new Error(
      "ImageKit is not configured. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in the environment and restart the server."
    );
  }
  const name = safeName(originalName);
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buf)], { type: mime }), name);
  form.append("fileName", name);
  form.append("folder", folder);
  form.append("useUniqueFileName", "true");
  const auth = Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString("base64");
  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}` },
    body: form,
  });
  const data = (await res.json().catch(() => null)) as { fileId?: string; url?: string; message?: string } | null;
  if (!res.ok || !data?.url) {
    throw new Error(`ImageKit upload failed: ${data?.message || res.status}`);
  }
  return { name, url: data.url, provider: "imagekit", fileId: data.fileId, size: buf.length, mime };
}

export async function recordMedia(meta: {
  name: string;
  originalName: string;
  url: string;
  provider: string;
  fileId?: string;
  mime: string;
  size: number;
  alt?: string;
  title?: string;
  userId?: number;
}): Promise<number> {
  await connectDb();
  const doc = await Media.create({
    _id: await nextId("media"),
    name: meta.name,
    original_name: meta.originalName.slice(0, 200),
    url: meta.url,
    provider: meta.provider,
    file_id: meta.fileId ?? null,
    mime: meta.mime,
    size: meta.size,
    alt: meta.alt ?? "",
    title: meta.title ?? "",
    created_by: meta.userId ?? null,
    created_at: now(),
  });
  return Number(doc._id);
}

/** Delete a stored file from ImageKit or local disk. */
export async function deleteStoredFile(provider: string, url: string, fileId?: string | null) {
  if (provider === "imagekit") {
    if (!imagekitConfigured() || !fileId) return;
    const auth = Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString("base64");
    await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, { method: "DELETE", headers: { Authorization: `Basic ${auth}` } }).catch(() => null);
    return;
  }
  try {
    const name = decodeURIComponent(url.split("/media/").pop() || "");
    if (name && !name.includes("/") && !name.includes("..")) {
      fs.rmSync(path.join(mediaDir(), name), { force: true });
    }
  } catch {
    /* ignore */
  }
}

/** ImageKit client-side upload auth params (signed direct upload). */
export function imagekitAuthParams() {
  const token = crypto.randomBytes(24).toString("hex");
  const expire = Math.floor(Date.now() / 1000) + 10 * 60;
  const signature = crypto.createHmac("sha1", process.env.IMAGEKIT_PRIVATE_KEY as string).update(token + expire).digest("hex");
  return {
    token,
    expire,
    signature,
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY as string,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT as string,
  };
}

/** Find every place a media URL is referenced (products, categories, posts, content, settings, pages). */
export async function mediaDependencies(url: string): Promise<string[]> {
  await connectDb();
  const deps: string[] = [];
  const rx = containsRegex(url);

  const products = await Product.find({ $or: [{ image: rx }, { gallery: rx }, { image_alt: rx }] }).select("name status").exec();
  for (const p of products) deps.push(`Product: ${p.name} (${p.status})`);

  const cats = await Category.find({ image: rx }).select("name").exec();
  for (const c of cats) deps.push(`Category: ${c.name}`);

  const posts = await BlogPost.find({ $or: [{ cover_image: rx }, { og_image: rx }] }).select("title status").exec();
  for (const p of posts) deps.push(`Article: ${p.title} (${p.status})`);

  const pages = await Page.find({ $or: [{ blocks_draft: rx }, { blocks_published: rx }, { og_image: rx }] }).select("title").exec();
  for (const p of pages) deps.push(`Page: ${p.title}`);

  const content = await SiteContent.find({ value: rx }).select("_id").exec();
  for (const c of content) deps.push(`Website content: ${c._id}`);

  const settings = await Setting.find({ value: rx }).select("_id").exec();
  for (const s of settings) deps.push(`Settings: ${s._id}`);

  const nav = await NavItem.find({ mega: rx }).select("label").exec();
  for (const n of nav) deps.push(`Navigation: ${n.label}`);
  return deps;
}
