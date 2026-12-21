import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity, addEvent, pushNotification } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Quote, User, Note, Event, FollowUp, Attachment } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };
const STATUSES = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("quotes.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const doc = await Quote.findById(n).exec();
  if (!doc) return fail("Quote request not found.", 404);
  const row = doc.toObject() as Record<string, unknown>;
  let assignedName: string | null = null;
  if (doc.assigned_to != null) {
    const u = await User.findById(Number(doc.assigned_to)).select("name").exec();
    assignedName = (u?.name as string) ?? null;
  }
  row.assigned_name = assignedName;
  const [notes, events, followUps, attachments, users] = await Promise.all([
    Note.find({ entity_type: "quote", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
    Event.find({ entity_type: "quote", entity_id: n }).sort({ created_at: -1, _id: -1 }).exec(),
    FollowUp.find({ entity_type: "quote", entity_id: n }).sort({ due_date: 1, _id: 1 }).exec(),
    Attachment.find({ entity_type: "quote", entity_id: n }).exec(),
    User.find({ active: 1 }).select("name role").sort({ name: 1 }).exec(),
  ]);
  return ok({ quote: row, notes, events, followUps, attachments, users, canManage: ["super_admin", "admin", "sales_manager"].includes(g.user.role) });
}

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("quotes.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const row = await Quote.findById(n).exec();
  if (!row) return fail("Quote request not found.", 404);
  const { ip } = await requestMeta();
  const changes: string[] = [];

  if ("status" in b) {
    const status = str(b.status);
    if (!STATUSES.includes(status)) return fail("Invalid status.", 422);
    if (status !== row.status) {
      await Quote.findByIdAndUpdate(n, { $set: { status, updated_at: now() } }).exec();
      await addEvent("quote", n, "status", `Status changed from ${row.status} → ${status}`, g.user);
      changes.push(`status → ${status.replace(/_/g, " ")}`);
      // Conversion tracking: stamp converted_at once
      if (status === "converted" && !row.converted_at) await Quote.findByIdAndUpdate(n, { $set: { converted_at: now() } }).exec();
      // "quotation_sent" may only be set when a real quotation detail was recorded or PDF attached
      if (status === "quotation_sent") {
        const hasRef = str(row.quote_ref as string) || !!str(b.quoteRef as string);
        const pdf = await Attachment.findOne({ entity_type: "quote", entity_id: n, mime: "application/pdf" }).select("_id").exec();
        if (!hasRef && !pdf) {
          await Quote.findByIdAndUpdate(n, { $set: { status: row.status as string, updated_at: now() } }).exec();
          return fail("Add a quotation reference (or upload the quotation PDF) before marking as Quotation Sent.", 422);
        }
        if (!row.quotation_sent_at) await Quote.findByIdAndUpdate(n, { $set: { quotation_sent_at: now() } }).exec();
      }
    }
  }
  if ("quoteRef" in b) {
    await Quote.findByIdAndUpdate(n, { $set: { quote_ref: str(b.quoteRef, 80) || null, updated_at: now() } }).exec();
    changes.push("quotation ref updated");
  }
  if ("quoteAmount" in b) {
    const amt = b.quoteAmount === null || b.quoteAmount === "" ? null : Number(b.quoteAmount);
    if (amt !== null && (!Number.isFinite(amt) || amt < 0)) return fail("Quotation amount must be a positive number.", 422);
    await Quote.findByIdAndUpdate(n, { $set: { quote_amount: amt, updated_at: now() } }).exec();
    changes.push("amount updated");
  }
  if ("quoteCurrency" in b) {
    const cur = str(b.quoteCurrency, 8).toUpperCase() || "USD";
    if (!/^[A-Z]{3}$/.test(cur)) return fail("Currency must be a 3-letter code (e.g. USD).", 422);
    await Quote.findByIdAndUpdate(n, { $set: { quote_currency: cur, updated_at: now() } }).exec();
    changes.push("currency updated");
  }
  if ("quoteDate" in b) {
    await Quote.findByIdAndUpdate(n, { $set: { quote_date: str(b.quoteDate, 30) || null, updated_at: now() } }).exec();
    changes.push("quotation date updated");
  }
  if ("assignedTo" in b) {
    const a = b.assignedTo === null || b.assignedTo === "" ? null : int(b.assignedTo, -1);
    if (a !== null && a >= 0) {
      const u = await User.findById(a).select("name").exec();
      if (!u) return fail("Assignee not found.", 422);
      await Quote.findByIdAndUpdate(n, { $set: { assigned_to: a, updated_at: now() } }).exec();
      await addEvent("quote", n, "assigned", `Assigned to ${u.name}`, g.user);
      changes.push(`assigned → ${u.name}`);
      if (a !== g.user.id) await pushNotification("assigned", `Quote request ${row.ref} assigned to you`, `${row.name} · ${row.product || "Multiple products"}`, `/admin/quotes/${n}`, ["sales_manager"], a);
    } else {
      await Quote.findByIdAndUpdate(n, { $set: { assigned_to: null, updated_at: now() } }).exec();
      changes.push("unassigned");
    }
  }
  if ("followUpDate" in b) {
    const fu = str(b.followUpDate, 30) || null;
    await Quote.findByIdAndUpdate(n, { $set: { follow_up_date: fu, updated_at: now() } }).exec();
    if (fu) await addEvent("quote", n, "follow_up", `Follow-up scheduled for ${fu}`, g.user);
    changes.push(fu ? `follow-up ${fu}` : "follow-up cleared");
  }
  if ("archived" in b) {
    await Quote.findByIdAndUpdate(n, { $set: { archived: b.archived ? 1 : 0, updated_at: now() } }).exec();
    changes.push(b.archived ? "archived" : "restored");
  }
  if (changes.length) await logActivity(g.user, "quote.update", "quote", n, `Quote ${row.ref}: ${changes.join(", ")}`, ip);
  return ok({ changed: changes });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("quotes.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Quote.findById(n).select("ref").exec();
  if (!row) return fail("Not found.", 404);
  await Note.deleteMany({ entity_type: "quote", entity_id: n }).exec();
  await Event.deleteMany({ entity_type: "quote", entity_id: n }).exec();
  await Attachment.deleteMany({ entity_type: "quote", entity_id: n }).exec();
  await Quote.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "quote.delete", "quote", n, `Deleted quote request ${row.ref}`, ip);
  return ok({ deleted: true });
}
