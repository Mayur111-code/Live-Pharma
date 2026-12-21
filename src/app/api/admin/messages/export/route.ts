import { guard, csvResponse, logActivity } from "@/lib/cms/api";
import { connectDb } from "@/lib/cms/db";
import { Message } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard("messages.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const from = url.searchParams.get("from") || "";
  const to = url.searchParams.get("to") || "";
  await connectDb();
  const filter: Record<string, unknown> = { archived: 0 };
  if (from || to) {
    const created: Record<string, string> = {};
    if (from) created.$gte = new Date(from).toISOString();
    if (to) { const end = new Date(to); end.setDate(end.getDate() + 1); created.$lt = end.toISOString(); }
    filter.created_at = created;
  }
  const docs = await Message.find(filter).sort({ created_at: -1, _id: -1 }).exec();
  const rows = docs.map((doc) => doc.toObject() as Record<string, unknown>);
  const { ip } = await requestMeta();
  await logActivity(g.user, "export.messages", "message", null, `Exported ${rows.length} messages to CSV`, ip);
  return csvResponse(
    ["ref", "date", "name", "email", "phone", "subject", "message", "source_page", "read_at", "replied_at", "archived"],
    rows.map((r) => [r.ref, r.created_at, r.name, r.email, r.phone, r.subject, r.message, r.source_page, r.read_at, r.replied_at, r.archived]),
    `live-pharma-messages-${new Date().toISOString().slice(0, 10)}.csv`
  );
}
