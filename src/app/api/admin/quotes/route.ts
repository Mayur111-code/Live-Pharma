import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, now, containsRegex } from "@/lib/cms/db";
import { Quote, User, Note, Event, Attachment } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard("quotes.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const status = url.searchParams.get("status") || "";
  const assigned = url.searchParams.get("assigned") || "";
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  const archived = url.searchParams.get("archived") === "1";
  const sort = url.searchParams.get("sort") || "newest";
  const page = Math.max(1, int(url.searchParams.get("page"), 1));
  const perPage = Math.min(100, Math.max(10, int(url.searchParams.get("perPage"), 20)));

  await connectDb();
  const filter: Record<string, unknown> = { archived: archived ? 1 : 0 };
  if (status) filter.status = status;
  if (assigned === "me") filter.assigned_to = g.user.id;
  else if (assigned === "unassigned") filter.assigned_to = null;
  else if (assigned) filter.assigned_to = int(assigned);
  if (from || to) {
    const created: Record<string, string> = {};
    if (from) created.$gte = new Date(from).toISOString();
    if (to) {
      const end = new Date(to);
      end.setDate(end.getDate() + 1);
      created.$lt = end.toISOString();
    }
    filter.created_at = created;
  }
  if (q) {
    const rx = containsRegex(q);
    filter.$or = [{ name: rx }, { company: rx }, { email: rx }, { product: rx }, { ref: rx }];
  }

  const total = await Quote.countDocuments(filter);
  let rows: Record<string, unknown>[];
  if (sort === "followup") {
    const agg = await Quote.aggregate([
      { $match: filter },
      { $addFields: { _fudNull: { $cond: [{ $eq: ["$follow_up_date", null] }, 1, 0] } } },
      { $sort: { _fudNull: 1, follow_up_date: 1, _id: 1 } },
      { $skip: (page - 1) * perPage },
      { $limit: perPage },
    ]);
    rows = agg.map((r: any) => {
      const { _fudNull, _id, ...rest } = r;
      void _fudNull;
      return { ...rest, id: _id };
    });
  } else {
    const docs = await Quote.find(filter)
      .sort(sort === "oldest" ? { created_at: 1, _id: 1 } : { created_at: -1, _id: -1 })
      .limit(perPage)
      .skip((page - 1) * perPage)
      .exec();
    rows = docs.map((doc) => doc.toObject() as Record<string, unknown>);
  }
  const allUsers = await User.find({}).select("name").exec();
  const nameMap = new Map(allUsers.map((u) => [Number(u._id), u.name as string]));
  for (const r of rows) r.assigned_name = r.assigned_to != null ? nameMap.get(Number(r.assigned_to)) ?? null : null;

  const statusAgg = await Quote.aggregate([{ $match: { archived: 0 } }, { $group: { _id: "$status", c: { $sum: 1 } } }]);
  const users = await User.find({ active: 1 }).select("name role").sort({ name: 1 }).exec();

  return ok({
    quotes: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    statusCounts: Object.fromEntries(statusAgg.map((c: any) => [c._id, c.c])),
    users,
    canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role),
  });
}

export async function PATCH(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("quotes.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ action?: string; ids?: number[] }>(req);
  const ids = Array.isArray(b?.ids) ? b!.ids.map((x) => int(x)).filter(Boolean) : [];
  if (!ids.length) return fail("Select at least one quote request.", 422);
  await connectDb();
  const { ip } = await requestMeta();
  if (b?.action === "archive" || b?.action === "unarchive") {
    await Quote.updateMany({ _id: { $in: ids } }, { $set: { archived: b.action === "archive" ? 1 : 0, updated_at: now() } }).exec();
    await logActivity(g.user, `quotes.bulk_${b.action}`, "quote", null, `${b.action === "archive" ? "Archived" : "Restored"} ${ids.length} quote request(s)`, ip);
    return ok({ changed: ids.length });
  }
  if (b?.action === "delete") {
    await Note.deleteMany({ entity_type: "quote", entity_id: { $in: ids } }).exec();
    await Event.deleteMany({ entity_type: "quote", entity_id: { $in: ids } }).exec();
    await Attachment.deleteMany({ entity_type: "quote", entity_id: { $in: ids } }).exec();
    await Quote.deleteMany({ _id: { $in: ids } }).exec();
    await logActivity(g.user, "quotes.bulk_delete", "quote", null, `Deleted ${ids.length} quote request(s)`, ip);
    return ok({ deleted: ids.length });
  }
  return fail("Unknown action.", 422);
}
