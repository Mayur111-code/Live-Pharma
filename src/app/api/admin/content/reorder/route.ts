import { guard, ok, fail, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import { connectDb, now, J } from "@/lib/cms/db";
import { SiteContent } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Save the home page section order + visibility (homeSections). */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("content.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ sections?: { id: string; label: string; visible: boolean }[] }>(req);
  const sections = Array.isArray(b?.sections) ? b!.sections : [];
  if (!sections.length) return fail("No sections provided.", 422);
  await connectDb();
  await SiteContent.findOneAndUpdate({ _id: "homeSections" }, { $set: { value: J(sections), updated_at: now() } }, { upsert: true }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "content.reorder", "content", "homeSections", "Updated home page section order/visibility", ip);
  try { revalidatePath("/"); } catch { /* noop */ }
  return ok({ count: sections.length });
}
