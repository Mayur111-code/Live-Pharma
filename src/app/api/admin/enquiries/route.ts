import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, now, containsRegex } from "@/lib/cms/db";
import { Enquiry, User, Category, Note, Event, FollowUp } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* GET /api/admin/enquiries — list with search/filters/sort/pagination */
export async function GET(req: Request) {
  const g = await guard("enquiries.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const status = url.searchParams.get("status") || "";
  const category = url.searchParams.get("category") || "";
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
  if (category) filter.category = category;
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
    filter.$or = [{ name: rx }, { company: rx }, { email: rx }, { product_name: rx }, { ref: rx }];
  }

  const total = await Enquiry.countDocuments(filter);
  let rows: Record<string, unknown>[];
  if (sort === "followup") {
    // ORDER BY CASE WHEN follow_up_date IS NULL THEN 1 ELSE 0 END, follow_up_date ASC
    const agg = await Enquiry.aggregate([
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
    const docs = await Enquiry.find(filter)
      .sort(sort === "oldest" ? { created_at: 1, _id: 1 } : { created_at: -1, _id: -1 })
      .limit(perPage)
      .skip((page - 1) * perPage)
      .exec();
    rows = docs.map((doc) => doc.toObject() as Record<string, unknown>);
  }
  // LEFT JOIN users for assigned_name
  const allUsers = await User.find({}).select("name").exec();
  const nameMap = new Map(allUsers.map((u) => [Number(u._id), u.name as string]));
  for (const r of rows) r.assigned_name = r.assigned_to != null ? nameMap.get(Number(r.assigned_to)) ?? null : null;

  const statusAgg = await Enquiry.aggregate([{ $match: { archived: 0 } }, { $group: { _id: "$status", c: { $sum: 1 } } }]);
  const users = await User.find({ active: 1 }).select("name role").sort({ name: 1 }).exec();
  const cats = await Category.find({}).select("slug display").sort({ sort: 1 }).exec();

  return ok({
    enquiries: rows,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    statusCounts: Object.fromEntries(statusAgg.map((c: any) => [c._id, c.c])),
    users,
    categories: cats,
    canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role),
  });
}

/* PATCH /api/admin/enquiries — bulk archive/delete/status */
export async function PATCH(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ action?: string; ids?: number[]; status?: string }>(req);
  const ids = Array.isArray(b?.ids) ? b!.ids.map((x) => int(x)).filter(Boolean) : [];
  if (!ids.length) return fail("Select at least one enquiry.", 422);
  const action = str(b?.action);
  await connectDb();
  const { ip } = await requestMeta();

  if (action === "archive") {
    await Enquiry.updateMany({ _id: { $in: ids } }, { $set: { archived: 1, updated_at: now() } }).exec();
    await logActivity(g.user, "enquiry.bulk_archive", "enquiry", null, `Archived ${ids.length} enquiry(ies)`, ip);
    return ok({ changed: ids.length });
  }
  if (action === "unarchive") {
    await Enquiry.updateMany({ _id: { $in: ids } }, { $set: { archived: 0, updated_at: now() } }).exec();
    return ok({ changed: ids.length });
  }
  if (action === "delete") {
    await Note.deleteMany({ entity_type: "enquiry", entity_id: { $in: ids } }).exec();
    await Event.deleteMany({ entity_type: "enquiry", entity_id: { $in: ids } }).exec();
    await FollowUp.deleteMany({ entity_type: "enquiry", entity_id: { $in: ids } }).exec();
    await Enquiry.deleteMany({ _id: { $in: ids } }).exec();
    await logActivity(g.user, "enquiry.bulk_delete", "enquiry", null, `Deleted ${ids.length} enquiry(ies)`, ip);
    return ok({ deleted: ids.length });
  }
  if (action === "status") {
    const status = str(b?.status);
    if (!["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"].includes(status)) return fail("Invalid status.", 422);
    await Enquiry.updateMany({ _id: { $in: ids } }, { $set: { status, updated_at: now() } }).exec();
    await logActivity(g.user, "enquiry.bulk_status", "enquiry", null, `Set status "${status}" on ${ids.length} enquiry(ies)`, ip);
    return ok({ changed: ids.length });
  }
  return fail("Unknown action.", 422);
}
