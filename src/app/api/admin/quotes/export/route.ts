import { guard, csvResponse, logActivity } from "@/lib/cms/api";
import { connectDb } from "@/lib/cms/db";
import { Quote, User } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard("quotes.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "";
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  await connectDb();
  const filter: Record<string, unknown> = { archived: 0 };
  if (status) filter.status = status;
  if (from || to) {
    const created: Record<string, string> = {};
    if (from) created.$gte = new Date(from).toISOString();
    if (to) { const end = new Date(to); end.setDate(end.getDate() + 1); created.$lt = end.toISOString(); }
    filter.created_at = created;
  }
  const docs = await Quote.find(filter).sort({ created_at: -1, _id: -1 }).exec();
  const allUsers = await User.find({}).select("name").exec();
  const nameMap = new Map(allUsers.map((u) => [Number(u._id), u.name as string]));
  const rows = docs.map((doc) => doc.toObject() as Record<string, unknown>);
  for (const r of rows) r.assigned_name = r.assigned_to != null ? nameMap.get(Number(r.assigned_to)) ?? null : null;
  const { ip } = await requestMeta();
  await logActivity(g.user, "export.quotes", "quote", null, `Exported ${rows.length} quote requests to CSV`, ip);
  return csvResponse(
    ["ref", "date", "status", "name", "company", "email", "phone", "country", "category", "product", "quantity", "destination", "incoterms", "documentation", "message", "source_page", "assigned_to", "follow_up_date", "quote_ref", "quote_amount", "quote_currency", "quote_date", "quotation_sent_at", "converted_at"],
    rows.map((r) => [r.ref, r.created_at, r.status, r.name, r.company, r.email, r.phone, r.country, r.category, r.product, r.quantity, r.destination, r.incoterms, r.documentation, r.message, r.source_page, r.assigned_name, r.follow_up_date, r.quote_ref, r.quote_amount, r.quote_currency, r.quote_date, r.quotation_sent_at, r.converted_at]),
    `live-pharma-quote-requests-${new Date().toISOString().slice(0, 10)}.csv`
  );
}
