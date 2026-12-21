import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity, addEvent } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Enquiry, Note, nextId } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** POST — add an internal note to an enquiry (never shown publicly). */
export async function POST(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<{ body?: string }>(req);
  const body = str(b?.body, 3000);
  if (body.length < 2) return fail("Write a note first.", 422);
  await connectDb();
  if (!(await Enquiry.findById(n).select("_id").exec())) return fail("Enquiry not found.", 404);
  const created = await Note.create({ _id: await nextId("notes"), entity_type: "enquiry", entity_id: n, user_id: g.user.id, user_name: g.user.name, body, created_at: now() });
  await addEvent("enquiry", n, "note", `Internal note added by ${g.user.name}`, g.user);
  const { ip } = await requestMeta();
  await logActivity(g.user, "enquiry.note", "enquiry", n, `Added internal note to enquiry #${n}`, ip);
  return ok({ id: Number(created._id) }, 201);
}
