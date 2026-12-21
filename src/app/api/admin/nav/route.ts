import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, parseJson } from "@/lib/cms/db";
import { NavItem, nextId } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const g = await guard("content.view");
  if (!("user" in g)) return g;
  await connectDb();
  const docs = await NavItem.find({}).sort({ location: 1, sort: 1, _id: 1 }).exec();
  const grouped: Record<string, unknown[]> = {};
  for (const doc of docs) {
    const r = doc.toObject() as Record<string, unknown>;
    (grouped[r.location as string] ||= []).push({ ...r, visible: !!r.visible, mega: r.mega ? parseJson(r.mega as string, null) : null });
  }
  return ok({ nav: grouped, canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

/* POST — add an item {location,label,href,note,heading,sort,visible} */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("nav.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  const location = str(b?.location, 40);
  const label = str(b?.label, 80);
  if (!location || label.length < 1) return fail("Location and label are required.", 422);
  await connectDb();
  const maxAgg = await NavItem.aggregate([{ $match: { location } }, { $group: { _id: null, m: { $max: "$sort" } } }]);
  const maxSort = Number(maxAgg[0]?.m ?? 0);
  const created = await NavItem.create({
    _id: await nextId("nav_items"),
    location,
    label,
    href: str(b?.href, 200) || "#",
    note: str(b?.note, 200) || null,
    heading: str(b?.heading, 120) || null,
    mega: "",
    sort: int(b?.sort, maxSort + 1),
    visible: b?.visible === false ? 0 : 1,
  });
  const { ip } = await requestMeta();
  await logActivity(g.user, "nav.create", "nav", Number(created._id), `Added nav item "${label}" (${location})`, ip);
  try { revalidatePath("/", "layout"); } catch { /* noop */ }
  return ok({ id: Number(created._id) }, 201);
}

/* PUT — reorder: {location, order:[ids]} or update one item {id, ...fields} */
export async function PUT(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("nav.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  await connectDb();
  const { ip } = await requestMeta();
  if (Array.isArray(b?.order)) {
    const order = (b!.order as unknown[]).map((x) => int(x));
    for (let i = 0; i < order.length; i++) {
      await NavItem.findByIdAndUpdate(order[i], { $set: { sort: i + 1 } }).exec();
    }
    await logActivity(g.user, "nav.reorder", "nav", null, `Reordered ${order.length} nav items`, ip);
  } else if (b?.id != null) {
    const id = int(b.id);
    const row = await NavItem.findById(id).exec();
    if (!row) return fail("Nav item not found.", 404);
    await NavItem.findByIdAndUpdate(id, {
      $set: {
        label: "label" in b ? str(b.label, 80) || (row.label as string) : (row.label as string),
        href: "href" in b ? str(b.href, 200) || "#" : (row.href as string),
        note: "note" in b ? str(b.note, 200) : (row.note as string | null),
        heading: "heading" in b ? str(b.heading, 120) : (row.heading as string | null),
        visible: "visible" in b ? (b.visible ? 1 : 0) : (row.visible as number),
      },
    }).exec();
    await logActivity(g.user, "nav.update", "nav", id, `Updated nav item "${row.label}"`, ip);
  } else {
    return fail("Nothing to update.", 422);
  }
  try { revalidatePath("/", "layout"); } catch { /* noop */ }
  return ok({});
}

/* DELETE ?id= */
export async function DELETE(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("nav.manage");
  if (!("user" in g)) return g;
  const id = int(new URL(req.url).searchParams.get("id"));
  await connectDb();
  const row = await NavItem.findById(id).select("label location").exec();
  if (!row) return fail("Nav item not found.", 404);
  await NavItem.findByIdAndDelete(id).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "nav.delete", "nav", id, `Removed nav item "${row.label}" (${row.location})`, ip);
  try { revalidatePath("/", "layout"); } catch { /* noop */ }
  return ok({ deleted: true });
}
