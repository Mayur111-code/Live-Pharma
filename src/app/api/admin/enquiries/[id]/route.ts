import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity, addEvent, pushNotification } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Enquiry, User, Note, Event, FollowUp, Attachment } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const STATUSES = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("enquiries.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const doc = await Enquiry.findById(n).exec();
  if (!doc) return fail("Enquiry not found.", 404);
  const row = doc.toObject() as Record<string, unknown>;
  let assignedName: string | null = null;
  if (doc.assigned_to != null) {
    const u = await User.findById(Number(doc.assigned_to)).select("name").exec();
    assignedName = (u?.name as string) ?? null;
  }
  row.assigned_name = assignedName;
  const [notes, events, followUps, attachments, users] = await Promise.all([
    Note.find({ entity_type: "enquiry", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
    Event.find({ entity_type: "enquiry", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
    FollowUp.find({ entity_type: "enquiry", entity_id: n }).sort({ due_date: 1, _id: 1 }).exec(),
    Attachment.find({ entity_type: "enquiry", entity_id: n }).exec(),
    User.find({ active: 1 }).select("name role").sort({ name: 1 }).exec(),
  ]);
  return ok({ enquiry: row, notes, events, followUps, attachments, users, canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role) });
}

/* PATCH — status / assignment / follow-up / archive */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const row = await Enquiry.findById(n).exec();
  if (!row) return fail("Enquiry not found.", 404);
  const { ip } = await requestMeta();
  const changes: string[] = [];

  if ("status" in b) {
    const status = str(b.status);
    if (!STATUSES.includes(status)) return fail("Invalid status.", 422);
    if (status !== row.status) {
      await Enquiry.findByIdAndUpdate(n, { $set: { status, updated_at: now() } }).exec();
      await addEvent("enquiry", n, "status", `Status changed from ${row.status} → ${status}`, g.user);
      changes.push(`status → ${status.replace(/_/g, " ")}`);
    }
  }
  if ("assignedTo" in b) {
    const a = b.assignedTo === null || b.assignedTo === "" ? null : int(b.assignedTo, -1);
    if (a !== null && a >= 0) {
      const u = await User.findById(a).select("name").exec();
      if (!u) return fail("Assignee not found.", 422);
      await Enquiry.findByIdAndUpdate(n, { $set: { assigned_to: a, updated_at: now() } }).exec();
      await addEvent("enquiry", n, "assigned", `Assigned to ${u.name}`, g.user);
      changes.push(`assigned → ${u.name}`);
      if (a !== g.user.id) await pushNotification("assigned", `Enquiry ${row.ref} assigned to you`, `${row.name} · ${row.product_name || "General"}`, `/admin/enquiries/${n}`, ["sales_manager"], a);
    } else {
      await Enquiry.findByIdAndUpdate(n, { $set: { assigned_to: null, updated_at: now() } }).exec();
      await addEvent("enquiry", n, "assigned", `Unassigned`, g.user);
      changes.push("unassigned");
    }
  }
  if ("followUpDate" in b) {
    const fu = str(b.followUpDate, 30) || null;
    await Enquiry.findByIdAndUpdate(n, { $set: { follow_up_date: fu, updated_at: now() } }).exec();
    if (fu) await addEvent("enquiry", n, "follow_up", `Follow-up scheduled for ${fu}`, g.user);
    changes.push(fu ? `follow-up ${fu}` : "follow-up cleared");
  }
  if ("archived" in b) {
    await Enquiry.findByIdAndUpdate(n, { $set: { archived: b.archived ? 1 : 0, updated_at: now() } }).exec();
    changes.push(b.archived ? "archived" : "restored");
  }
  if (changes.length) await logActivity(g.user, "enquiry.update", "enquiry", n, `Enquiry ${row.ref}: ${changes.join(", ")}`, ip);
  return ok({ changed: changes });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Enquiry.findById(n).select("ref").exec();
  if (!row) return fail("Not found.", 404);
  await Note.deleteMany({ entity_type: "enquiry", entity_id: n }).exec();
  await Event.deleteMany({ entity_type: "enquiry", entity_id: n }).exec();
  await FollowUp.deleteMany({ entity_type: "enquiry", entity_id: n }).exec();
  await Enquiry.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "enquiry.delete", "enquiry", n, `Deleted enquiry ${row.ref}`, ip);
  return ok({ deleted: true });
}
