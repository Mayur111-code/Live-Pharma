import { guard, ok, fail, readJson, sameOrigin, int, logActivity } from "@/lib/cms/api";
import { connectDb, now, containsRegex } from "@/lib/cms/db";
import { Message, Note, Event } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard("messages.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const filter = url.searchParams.get("filter") || "all"; // all | unread | read | replied | archived
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  const page = Math.max(1, int(url.searchParams.get("page"), 1));
  const perPage = Math.min(100, Math.max(10, int(url.searchParams.get("perPage"), 20)));

  await connectDb();
  const f: Record<string, unknown> = { archived: filter === "archived" ? 1 : 0 };
  if (filter === "unread") f.read_at = null;
  if (filter === "read") { f.read_at = { $ne: null }; f.replied_at = null; }
  if (filter === "replied") f.replied_at = { $ne: null };
  if (from || to) {
    const created: Record<string, string> = {};
    if (from) created.$gte = new Date(from).toISOString();
    if (to) { const end = new Date(to); end.setDate(end.getDate() + 1); created.$lt = end.toISOString(); }
    f.created_at = created;
  }
  if (q) {
    const rx = containsRegex(q);
    f.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }, { ref: rx }];
  }
  const total = await Message.countDocuments(f);
  const rows = await Message.find(f).sort({ created_at: -1, _id: -1 }).limit(perPage).skip((page - 1) * perPage).exec();
  const [tTotal, tUnread, tReplied, tArchived] = await Promise.all([
    Message.countDocuments(),
    Message.countDocuments({ read_at: null, archived: 0 }),
    Message.countDocuments({ replied_at: { $ne: null } }),
    Message.countDocuments({ archived: 1 }),
  ]);
  const stats = { total: tTotal, unread: tUnread, replied: tReplied, archived: tArchived };
  return ok({ messages: rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)), stats, canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role) });
}

export async function PATCH(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("messages.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ action?: string; ids?: number[] }>(req);
  const ids = Array.isArray(b?.ids) ? b!.ids.map((x) => int(x)).filter(Boolean) : [];
  if (!ids.length) return fail("Select at least one message.", 422);
  await connectDb();
  const { ip } = await requestMeta();
  if (b?.action === "read") {
    const ts = now();
    await Message.updateMany({ _id: { $in: ids } }, [{ $set: { read_at: { $ifNull: ["$read_at", ts] }, updated_at: ts } }] as any).exec();
    return ok({ changed: ids.length });
  }
  if (b?.action === "unread") {
    await Message.updateMany({ _id: { $in: ids } }, { $set: { read_at: null, updated_at: now() } }).exec();
    return ok({ changed: ids.length });
  }
  if (b?.action === "archive" || b?.action === "unarchive") {
    await Message.updateMany({ _id: { $in: ids } }, { $set: { archived: b.action === "archive" ? 1 : 0, updated_at: now() } }).exec();
    await logActivity(g.user, `messages.bulk_${b.action}`, "message", null, `${b.action === "archive" ? "Archived" : "Restored"} ${ids.length} message(s)`, ip);
    return ok({ changed: ids.length });
  }
  if (b?.action === "delete") {
    await Note.deleteMany({ entity_type: "message", entity_id: { $in: ids } }).exec();
    await Event.deleteMany({ entity_type: "message", entity_id: { $in: ids } }).exec();
    await Message.deleteMany({ _id: { $in: ids } }).exec();
    await logActivity(g.user, "messages.bulk_delete", "message", null, `Deleted ${ids.length} message(s)`, ip);
    return ok({ deleted: ids.length });
  }
  return fail("Unknown action.", 422);
}
