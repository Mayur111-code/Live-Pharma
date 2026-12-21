import { guard, ok, fail, readJson, sameOrigin, int, logActivity, addEvent } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Message, User, Note, Event } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("messages.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const doc = await Message.findById(n).exec();
  if (!doc) return fail("Message not found.", 404);
  const row = doc.toObject() as Record<string, unknown>;
  let repliedByName: string | null = null;
  if (doc.replied_by != null) {
    const u = await User.findById(Number(doc.replied_by)).select("name").exec();
    repliedByName = (u?.name as string) ?? null;
  }
  row.replied_by_name = repliedByName;
  // Opening a message marks it read (first time)
  if (!row.read_at) {
    const ts = now();
    await Message.findByIdAndUpdate(n, { $set: { read_at: ts, updated_at: ts } }).exec();
    row.read_at = ts;
  }
  const [notes, events] = await Promise.all([
    Note.find({ entity_type: "message", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
    Event.find({ entity_type: "message", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
  ]);
  return ok({ message: row, notes, events, canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role) });
}

/** PATCH — archive / unarchive / mark replied */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("messages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const row = await Message.findById(n).exec();
  if (!row) return fail("Message not found.", 404);
  const { ip } = await requestMeta();
  if ("archived" in b) {
    await Message.findByIdAndUpdate(n, { $set: { archived: b.archived ? 1 : 0, updated_at: now() } }).exec();
    await logActivity(g.user, "message.archive", "message", n, `${b.archived ? "Archived" : "Restored"} message ${row.ref}`, ip);
  }
  if (b.markReplied === true) {
    await Message.findByIdAndUpdate(n, {
      $set: {
        replied_at: (row.replied_at as string | null) ?? now(),
        replied_by: (row.replied_by as number | null) ?? g.user.id,
        updated_at: now(),
      },
    }).exec();
    await addEvent("message", n, "replied", `Marked as replied by ${g.user.name}`, g.user);
    await logActivity(g.user, "message.replied", "message", n, `Marked message ${row.ref} as replied`, ip);
  }
  return ok({});
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("messages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Message.findById(n).select("ref").exec();
  if (!row) return fail("Not found.", 404);
  await Note.deleteMany({ entity_type: "message", entity_id: n }).exec();
  await Event.deleteMany({ entity_type: "message", entity_id: n }).exec();
  await Message.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "message.delete", "message", n, `Deleted message ${row.ref}`, ip);
  return ok({ deleted: true });
}
