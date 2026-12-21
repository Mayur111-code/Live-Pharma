import fs from "node:fs";
import path from "node:path";
import { mediaDir } from "@/lib/cms/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".avif": "image/avif", ".gif": "image/gif", ".svg": "image/svg+xml", ".pdf": "application/pdf",
};

/** Serves locally-stored media (used when ImageKit is not configured). */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const clean = path.basename(decodeURIComponent(name));
  if (!clean || clean.includes("..")) return new Response("Not found", { status: 404 });
  const file = path.join(mediaDir(), clean);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return new Response("Not found", { status: 404 });
  const ext = path.extname(clean).toLowerCase();
  const buf = fs.readFileSync(file);
  const isPdf = ext === ".pdf";
  const isSvg = ext === ".svg";
  return new Response(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": String(buf.length),
      "Cache-Control": isPdf ? "private, max-age=0, no-store" : "public, max-age=31536000, immutable",
      "Content-Disposition": isPdf ? `inline; filename="${clean}"` : "inline",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": isSvg ? "default-src 'none'; style-src 'unsafe-inline'" : "default-src 'none'",
    },
  });
}
