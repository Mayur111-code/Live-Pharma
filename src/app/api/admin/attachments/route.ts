import { guard, ok, fail, str, int, logActivity, addEvent } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Quote, Enquiry, Attachment, nextId } from "@/lib/cms/models";
import { storeFile, ALLOWED_DOC_MIME, ALLOWED_IMAGE_MIME, MAX_DOC_BYTES, imagekitConfigured } from "@/lib/cms/storage";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST multipart: entityType (quote|enquiry), entityId, file → stored on ImageKit, downloadable only via the authenticated route. */
export async function POST(req: Request) {
  const g = await guard("quotes.manage");
  if (!("user" in g)) return g;
  if (!imagekitConfigured())
    return fail("ImageKit is not configured on this server. Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY and IMAGEKIT_URL_ENDPOINT in the environment, then restart — uploads are never stored on local disk.", 503);
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Upload must be multipart form data.", 400);
  }
  const entityType = str(form.get("entityType"), 20);
  const entityId = int(form.get("entityId"));
  if (!["quote", "enquiry"].includes(entityType) || !entityId) return fail("Missing entity reference.", 422);
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose a file to attach.", 422);
  const mime = file.type || "application/pdf";
  if (!ALLOWED_DOC_MIME.includes(mime)) return fail("Attachments must be PDF documents.", 415);
  if (file.size > MAX_DOC_BYTES) return fail("PDF documents must be 15 MB or smaller.", 413);
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.subarray(0, 5).toString("latin1") !== "%PDF-") return fail("File content does not match a PDF document.", 415);

  await connectDb();
  const Model = entityType === "quote" ? Quote : Enquiry;
  const row = await Model.findById(entityId).select("ref").exec();
  if (!row) return fail("Record not found.", 404);

  try {
    const up = await storeFile(buf, file.name || "quotation.pdf", mime, "/live-pharma/attachments");
    const created = await Attachment.create({
      _id: await nextId("attachments"),
      entity_type: entityType,
      entity_id: entityId,
      filename: (file.name || "document.pdf").slice(0, 160),
      stored_name: up.url,
      mime,
      size: up.size,
      uploaded_at: now(),
    });
    await addEvent(entityType, entityId, "attachment", `${g.user.name} attached ${file.name}`, g.user);
    const { ip } = await requestMeta();
    await logActivity(g.user, "attachment.upload", entityType, entityId, `Attached "${file.name}" to ${row.ref}`, ip);
    return ok({ id: Number(created._id), filename: file.name, size: up.size }, 201);
  } catch (e) {
    console.error("[attachments] upload failed", e);
    return fail("Upload failed — storage did not accept the file.", 502);
  }
}
