import { guard, ok, fail, readJson, sameOrigin, str, int } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Message, Note, nextId } from "@/lib/cms/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("messages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<{ body?: string }>(req);
  const body = str(b?.body, 3000);
  if (body.length < 2) return fail("Write a note first.", 422);
  await connectDb();
  if (!(await Message.findById(n).select("_id").exec())) return fail("Message not found.", 404);
  const created = await Note.create({ _id: await nextId("notes"), entity_type: "message", entity_id: n, user_id: g.user.id, user_name: g.user.name, body, created_at: now() });
  return ok({ id: Number(created._id) }, 201);
}
