import fs from "node:fs";
import path from "node:path";
import { guard, ok, fail, sameOrigin, int, logActivity } from "@/lib/cms/api";
import { connectDb, mediaDir } from "@/lib/cms/db";
import { Attachment } from "@/lib/cms/models";
import { deleteStoredFile } from "@/lib/cms/storage";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** GET — authenticated, private download of an attachment. */
export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("quotes.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const row = await Attachment.findById(int(id)).exec();
  if (!row) return fail("Attachment not found.", 404);
  const stored = row.stored_name as string;
  // local storage → read from disk; imagekit → redirect to signed-free private fetch is not available, so stream from URL requires creds; we redirect for imagekit URLs.
  if (stored.startsWith("/media/") || stored.includes("/media/")) {
    const name = path.basename(decodeURIComponent(stored));
    const file = path.join(mediaDir(), name);
    if (!fs.existsSync(file)) return fail("Stored file is missing.", 410);
    const buf = fs.readFileSync(file);
    return new Response(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": (row.mime as string) || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${(row.filename as string).replace(/["\\]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return Response.redirect(stored, 302);
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("quotes.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Attachment.findById(n).exec();
  if (!row) return fail("Attachment not found.", 404);
  await deleteStoredFile("local", row.stored_name as string);
  await Attachment.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "attachment.delete", row.entity_type as string, row.entity_id as number, `Removed attachment "${row.filename}"`, ip);
  return ok({ deleted: true });
}
