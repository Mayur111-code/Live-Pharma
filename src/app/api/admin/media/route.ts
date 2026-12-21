import { guard, ok, fail, csvResponse, logActivity, str, int } from "@/lib/cms/api";
import { connectDb } from "@/lib/cms/db";
import { Media } from "@/lib/cms/models";
import { recordMedia, storeFile, ALLOWED_IMAGE_MIME, ALLOWED_DOC_MIME, MAX_IMAGE_BYTES, MAX_DOC_BYTES, imagekitConfigured, isImagekitUrl } from "@/lib/cms/storage";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* GET — list media (search, type filter) */
export async function GET(req: Request) {
  const g = await guard("media.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const kind = url.searchParams.get("kind") || ""; // image | pdf
  const id = url.searchParams.get("id");

  await connectDb();
  if (id) {
    const row = await Media.findById(int(id)).exec();
    if (!row) return fail("Not found.", 404);
    return ok({ asset: row });
  }

  const filter: Record<string, unknown> = {};
  if (kind === "image") {
    filter.mime = { $regex: "^image/", $options: "i" };
  } else if (kind === "pdf") {
    filter.mime = "application/pdf";
  }
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { title: rx }, { alt: rx }, { original_name: rx }];
  }
  const [rows, total, pdfs, bytesAgg] = await Promise.all([
    Media.find(filter).sort({ created_at: -1 }).limit(500).exec(),
    Media.countDocuments(),
    Media.countDocuments({ mime: "application/pdf" }),
    Media.aggregate([{ $group: { _id: null, bytes: { $sum: "$size" } } }]),
  ]);
  const counts = { total, pdfs, bytes: bytesAgg[0]?.bytes ?? 0 };
  return ok({
    assets: rows,
    counts,
    canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role),
    provider: imagekitConfigured() ? "imagekit" : "local",
  });
}

/* POST — multipart upload (server-authorized flow straight to ImageKit) */
export async function POST(req: Request) {
  const g = await guard("media.manage");
  if (!("user" in g)) return g;
  if (!imagekitConfigured())
    return fail("ImageKit is not configured on this server. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in the environment, then restart — uploads are never stored on local disk.", 503);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Upload must be multipart form data.", 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose a file to upload.", 422);
  const mime = file.type || "";
  const isImage = ALLOWED_IMAGE_MIME.includes(mime);
  const isDoc = ALLOWED_DOC_MIME.includes(mime);
  if (!isImage && !isDoc) return fail("Only images (JPG, PNG, WebP, AVIF, GIF, SVG) and PDF documents are allowed.", 415);
  if (isImage && file.size > MAX_IMAGE_BYTES) return fail("Images must be 8 MB or smaller.", 413);
  if (isDoc && file.size > MAX_DOC_BYTES) return fail("PDF documents must be 15 MB or smaller.", 413);

  const buf = Buffer.from(await file.arrayBuffer());
  // Basic content sniffing for images to reject disguised files
  if (mime === "image/jpeg" && !(buf[0] === 0xff && buf[1] === 0xd8)) return fail("File content does not match a JPEG image.", 415);
  if (mime === "image/png" && !(buf[0] === 0x89 && buf[1] === 0x50)) return fail("File content does not match a PNG image.", 415);
  if (mime === "application/pdf" && buf.subarray(0, 5).toString("latin1") !== "%PDF-") return fail("File content does not match a PDF document.", 415);

  try {
    const up = await storeFile(buf, file.name || "upload", mime);
    const hasAlt = form.get("alt");
    const alt = str(hasAlt, 300);
    const title = str(form.get("title"), 200) || file.name || up.name;
    const id = await recordMedia({
      name: up.name,
      originalName: file.name || up.name,
      url: up.url,
      provider: up.provider,
      fileId: up.fileId,
      mime,
      size: up.size,
      alt,
      title,
      userId: g.user.id,
    });
    const { ip } = await requestMeta();
    await logActivity(g.user, "media.upload", "media", id, `Uploaded ${file.name} (${(up.size / 1024).toFixed(0)} KB, ${up.provider})`, ip);
    return ok({ id, url: up.url, provider: up.provider }, 201);
  } catch (e) {
    console.error("[media] upload error", e);
    return fail("Upload failed — the storage service did not accept the file. Check server logs and storage configuration.", 502);
  }
}

/* Register an ImageKit asset uploaded directly from the browser via signed params */
export async function PUT(req: Request) {
  const g = await guard("media.manage");
  if (!("user" in g)) return g;
  const body = (await req.json().catch(() => null)) as { url?: string; fileId?: string; name?: string; alt?: string; title?: string; mime?: string; size?: number } | null;
  if (!body?.url || !body.fileId) return fail("Missing uploaded file details.", 422);
  if (!imagekitConfigured())
    return fail("ImageKit is not configured on this server. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in the environment, then restart.", 503);
  if (!isImagekitUrl(body.url)) return fail("The uploaded file URL does not belong to the configured ImageKit endpoint.", 422);
  const id = await recordMedia({
    name: body.name || "imagekit-upload",
    originalName: body.name || "imagekit-upload",
    url: body.url,
    provider: "imagekit",
    fileId: body.fileId,
    mime: body.mime || "image/jpeg",
    size: int(body.size, 0),
    alt: str(body.alt, 300),
    title: str(body.title, 200) || body.name || "",
    userId: g.user.id,
  });
  return ok({ id }, 201);
}
