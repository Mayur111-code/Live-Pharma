import { guard, ok, fail, sameOrigin, int, logActivity } from "@/lib/cms/api";
import { revalidatePath } from "next/cache";
import { connectDb, now } from "@/lib/cms/db";
import { Page } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** POST — discard unpublished changes (copy published blocks back to draft), or unpublish with ?unpublish=1 */
export async function POST(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("pages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const url = new URL(req.url);
  await connectDb();
  const row = await Page.findById(n).exec();
  if (!row) return fail("Page not found.", 404);
  const { ip } = await requestMeta();

  if (url.searchParams.get("unpublish") === "1") {
    await Page.findByIdAndUpdate(n, { $set: { status: "draft", updated_at: now() } }).exec();
    await logActivity(g.user, "page.unpublish", "page", n, `Unpublished page "${row.title}"`, ip);
    try { revalidatePath(`/p/${row.slug}`); revalidatePath("/sitemap.xml"); } catch { /* noop */ }
    return ok({ unpublished: true });
  }
  await Page.findByIdAndUpdate(n, { $set: { blocks_draft: row.blocks_published as string, has_draft: 0, updated_at: now() } }).exec();
  await logActivity(g.user, "page.discard", "page", n, `Discarded draft changes on "${row.title}"`, ip);
  return ok({ reverted: true });
}
