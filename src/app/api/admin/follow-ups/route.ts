import { guard, ok, fail, readJson, sameOrigin, str, int } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Quote, Enquiry, FollowUp, nextId } from "@/lib/cms/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  const entityType = str(b?.entityType, 20);
  const entityId = int(b?.entityId);
  const dueDate = str(b?.dueDate, 30);
  if (!["enquiry", "quote"].includes(entityType) || !entityId) return fail("Missing entity.", 422);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return fail("Pick a follow-up date.", 422);
  await connectDb();
  const Model = entityType === "quote" ? Quote : Enquiry;
  const row = await Model.findById(entityId).select("_id").exec();
  if (!row) return fail("Record not found.", 404);
  const created = await FollowUp.create({
    _id: await nextId("follow_ups"),
    entity_type: entityType,
    entity_id: entityId,
    title: str(b?.title, 160) || "Follow up",
    due_date: dueDate,
    note: str(b?.note, 500) || null,
    completed: 0,
    created_by: g.user.id,
    created_at: now(),
  });
  await Model.findByIdAndUpdate(entityId, { $set: { follow_up_date: dueDate, updated_at: now() } }).exec();
  return ok({ id: Number(created._id) }, 201);
}
