import { guard, ok } from "@/lib/cms/api";
import { connectDb } from "@/lib/cms/db";
import { Product, Category, Enquiry, Quote, Message, Page, BlogPost, Media, User, ActivityLog, FollowUp } from "@/lib/cms/models";
import type { Model } from "mongoose";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Range = { from: string; to: string; label: string };

function rangeFromQuery(url: URL): Range {
  const preset = url.searchParams.get("range") || "30";
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  let start = new Date(now);
  start.setHours(0, 0, 0, 0);
  let label = "Last 30 days";

  if (preset === "today") {
    label = "Today";
  } else if (preset === "7") {
    start.setDate(start.getDate() - 6);
    label = "Last 7 days";
  } else if (preset === "30") {
    start.setDate(start.getDate() - 29);
    label = "Last 30 days";
  } else if (preset === "90") {
    start.setDate(start.getDate() - 89);
    label = "Last 90 days";
  } else if (preset === "custom") {
    const f = url.searchParams.get("from");
    const t = url.searchParams.get("to");
    if (f) start = new Date(`${f}T00:00:00`);
    if (t) end.setTime(new Date(`${t}T23:59:59.999`).getTime());
    label = `${f || "…"} → ${t || "…"}`;
  }
  return { from: start.toISOString(), to: end.toISOString(), label };
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  const g = await guard("dashboard.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const range = rangeFromQuery(url);
  await connectDb();
  const role = g.user.role;
  const canSales = ["super_admin", "admin", "sales_manager"].includes(role);

  const cnt = (m: Model<any>, filter: Record<string, unknown> = {}) => m.countDocuments(filter);

  /* ------- headline counters (all real, from MongoDB) ------- */
  const [pTotal, pPub, pDraft, pArch, categories, eTotal, eNew, ePending, eConverted, eActive, qTotal, qNew, qSent, qConverted, mTotal, mUnread, mReplied, pgTotal, pgPub, bTotal, bPub, bDraft, bSched, media, users] =
    await Promise.all([
      cnt(Product),
      cnt(Product, { status: "published" }),
      cnt(Product, { status: "draft" }),
      cnt(Product, { status: "archived" }),
      cnt(Category, { active: 1 }),
      cnt(Enquiry),
      cnt(Enquiry, { status: "new" }),
      cnt(Enquiry, { status: { $in: ["contacted", "under_review", "negotiation"] } }),
      cnt(Enquiry, { status: "converted" }),
      cnt(Enquiry, { archived: 0 }),
      cnt(Quote, { archived: 0 }),
      cnt(Quote, { archived: 0, status: "new" }),
      cnt(Quote, { archived: 0, status: "quotation_sent" }),
      cnt(Quote, { archived: 0, status: "converted" }),
      cnt(Message, { archived: 0 }),
      cnt(Message, { archived: 0, read_at: null }),
      cnt(Message, { archived: 0, replied_at: { $ne: null } }),
      cnt(Page),
      cnt(Page, { status: "published" }),
      cnt(BlogPost),
      cnt(BlogPost, { status: "published" }),
      cnt(BlogPost, { status: "draft" }),
      cnt(BlogPost, { status: "scheduled" }),
      cnt(Media),
      cnt(User, { active: 1 }),
    ]);

  /* ------- enquiries/quotes/messages over time (within range, bucketed by day) ------- */
  const fromDay = new Date(range.from);
  const toDay = new Date(range.to);
  const spanDays = Math.max(1, Math.round((toDay.getTime() - fromDay.getTime()) / 86400000) + 1);
  const bucketDays = spanDays > 120 ? 7 : 1;

  async function series(model: Model<any>): Promise<{ label: string; value: number }[]> {
    const docs = await model.find({ created_at: { $gte: range.from, $lte: range.to } }).select("created_at").exec();
    const map = new Map<string, number>();
    for (const doc of docs) {
      const day = String(doc.created_at ?? "").slice(0, 10);
      if (day) map.set(day, (map.get(day) ?? 0) + 1);
    }
    const out: { label: string; value: number }[] = [];
    for (let i = 0; i < spanDays; i += bucketDays) {
      const day = new Date(fromDay.getTime() + i * 86400000);
      let sum = 0;
      for (let j = 0; j < bucketDays && i + j < spanDays; j++) {
        const k = dayKey(new Date(fromDay.getTime() + (i + j) * 86400000));
        sum += map.get(k) ?? 0;
      }
      out.push({ label: dayKey(day), value: sum });
    }
    return out;
  }
  const [enquirySeries, quoteSeries, messageSeries] = await Promise.all([series(Enquiry), series(Quote), series(Message)]);

  /* ------- status distribution ------- */
  async function statusDist(model: Model<any>) {
    const rows = await model.aggregate([{ $match: { archived: 0 } }, { $group: { _id: "$status", c: { $sum: 1 } } }]);
    return rows.map((r: any) => ({ status: r._id, c: r.c }));
  }
  const [enquiryStatus, quoteStatus] = await Promise.all([statusDist(Enquiry), statusDist(Quote)]);

  /* ------- category distribution (published products per category) ------- */
  const [cats, prodByCat] = await Promise.all([
    Category.find({}).sort({ sort: 1 }).exec(),
    Product.aggregate([
      { $group: { _id: "$category", total: { $sum: 1 }, published: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } } } },
    ]),
  ]);
  const prodMap = new Map(prodByCat.map((r: any) => [r._id, r]));
  const categoryDist = cats.map((c) => {
    const r = prodMap.get(c.slug as string);
    return { slug: c.slug, display: c.display, total: r?.total ?? 0, published: r?.published ?? 0 };
  });

  /* ------- monthly trend (last 6 months) ------- */
  const since180 = new Date(Date.now() - 180 * 86400000).toISOString();
  const monthlyRows = await Enquiry.aggregate([
    { $match: { created_at: { $gte: since180 } } },
    { $group: { _id: { $substrCP: ["$created_at", 0, 7] }, c: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const monthly = monthlyRows.map((r: any) => ({ ym: r._id, c: r.c }));

  /* ------- recent activity + top items ------- */
  const activity = await ActivityLog.find({}).sort({ created_at: -1 }).limit(12).exec();
  const recentEnquiries = canSales
    ? await Enquiry.find({ archived: 0 }).select("ref name company product_name status created_at").sort({ created_at: -1 }).limit(6).exec()
    : [];
  let upcomingFollowUps: { kind: string; id: number; ref: unknown; name: unknown; follow_up_date: unknown }[] = [];
  if (canSales) {
    const today = new Date().toISOString().slice(0, 10);
    const [enqF, quoF] = await Promise.all([
      Enquiry.find({ follow_up_date: { $ne: null, $gte: today }, archived: 0 }).select("ref name follow_up_date").exec(),
      Quote.find({ follow_up_date: { $ne: null, $gte: today }, archived: 0 }).select("ref name follow_up_date").exec(),
    ]);
    upcomingFollowUps = [
      ...enqF.map((r) => ({ kind: "enquiry", id: Number(r._id), ref: r.ref, name: r.name, follow_up_date: r.follow_up_date })),
      ...quoF.map((r) => ({ kind: "quote", id: Number(r._id), ref: r.ref, name: r.name, follow_up_date: r.follow_up_date })),
    ]
      .sort((a, b) => String(a.follow_up_date).localeCompare(String(b.follow_up_date)))
      .slice(0, 8);
    void FollowUp;
  }

  return ok({
    range,
    counters: {
      products: { total: pTotal ?? 0, published: pPub ?? 0, draft: pDraft ?? 0, archived: pArch ?? 0 },
      categories,
      enquiries: { total: eTotal ?? 0, new: eNew ?? 0, pending: ePending ?? 0, converted: eConverted ?? 0 },
      quotes: { total: qTotal ?? 0, new: qNew ?? 0, sent: qSent ?? 0, converted: qConverted ?? 0 },
      messages: { total: mTotal ?? 0, unread: mUnread ?? 0, replied: mReplied ?? 0 },
      pages: { total: pgTotal ?? 0, published: pgPub ?? 0 },
      posts: { total: bTotal ?? 0, published: bPub ?? 0, draft: bDraft ?? 0, scheduled: bSched ?? 0 },
      media,
      users,
    },
    series: { enquiries: enquirySeries, quotes: quoteSeries, messages: messageSeries, bucketDays },
    enquiryStatus,
    quoteStatus,
    categoryDist,
    monthly,
    activity,
    recentEnquiries,
    upcomingFollowUps,
    canSales,
  });
}
