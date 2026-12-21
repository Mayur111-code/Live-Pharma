import { guard, ok, fail, readJson, sameOrigin, int } from "@/lib/cms/api";
import { connectDb, now, parseJson, containsRegex } from "@/lib/cms/db";
import { Notification, NotificationRead, Enquiry, Quote, Message } from "@/lib/cms/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function visibleFilter(role: string, userId: number): Record<string, unknown> {
  return {
    $or: [
      { roles: containsRegex(`"${role}"`), user_id: null },
      { user_id: userId },
    ],
  };
}

export async function GET(req: Request) {
  const g = await guard();
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const limit = Math.min(50, Math.max(5, int(url.searchParams.get("limit"), 20)));
  await connectDb();
  const filter = visibleFilter(g.user.role, g.user.id);
  const [docs, readDocs] = await Promise.all([
    Notification.find(filter).sort({ created_at: -1, _id: -1 }).limit(limit).exec(),
    NotificationRead.find({ user_id: g.user.id }).select("notification_id").exec(),
  ]);
  const readSet = new Set(readDocs.map((r) => Number(r.notification_id)));
  const visibleIds = await Notification.find(filter).select("_id").exec();
  const unread = visibleIds.filter((d) => !readSet.has(Number(d._id))).length;
  const canSales = ["super_admin", "admin", "sales_manager"].includes(g.user.role);
  let badges = { enquiries: 0, quotes: 0, messages: 0 };
  if (canSales) {
    const [enquiries, quotes, messages] = await Promise.all([
      Enquiry.countDocuments({ status: "new", archived: 0 }),
      Quote.countDocuments({ status: "new", archived: 0 }),
      Message.countDocuments({ read_at: null, archived: 0 }),
    ]);
    badges = { enquiries, quotes, messages };
  }
  if (url.searchParams.get("badges") === "1") return ok({ badges, notifications: [], unread });
  return ok({
    badges,
    notifications: docs.map((doc) => {
      const r = doc.toObject() as Record<string, unknown>;
      return { ...r, is_read: readSet.has(Number(doc._id)), roles: parseJson<string[]>(r.roles as string, []) };
    }),
    unread,
  });
}

/* POST — mark one read {id} or all read {all:true}, or dismiss all */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard();
  if (!("user" in g)) return g;
  const b = await readJson<{ id?: number; all?: boolean }>(req);
  await connectDb();
  if (b?.all) {
    const ids = await Notification.find(visibleFilter(g.user.role, g.user.id)).select("_id").exec();
    for (const d of ids) {
      await NotificationRead.updateOne(
        { notification_id: Number(d._id), user_id: g.user.id },
        { $setOnInsert: { notification_id: Number(d._id), user_id: g.user.id, read_at: now() } },
        { upsert: true }
      ).exec();
    }
    return ok({ marked: ids.length });
  }
  if (b?.id) {
    await NotificationRead.updateOne(
      { notification_id: int(b.id), user_id: g.user.id },
      { $setOnInsert: { notification_id: int(b.id), user_id: g.user.id, read_at: now() } },
      { upsert: true }
    ).exec();
    return ok({});
  }
  return fail("Nothing to mark.", 422);
}
