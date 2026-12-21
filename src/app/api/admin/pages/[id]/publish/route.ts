import { guard, ok, fail, sameOrigin, int, logActivity } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Page } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** POST — publish current draft to the live page */
export async function POST(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("pages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Page.findById(n).exec();
  if (!row) return fail("Page not found.", 404);
  if ((row.has_draft as number) === 0 && row.status === "published") return fail("No unpublished changes — publish is already up to date.", 409);
  const ts = now();
  await Page.findByIdAndUpdate(n, {
    $set: { blocks_published: row.blocks_draft as string, has_draft: 0, status: "published", published_at: ts, updated_at: ts },
  }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "page.publish", "page", n, `Published page "${row.title}" → /p/${row.slug}`, ip);
  try { revalidatePath(`/p/${row.slug}`); revalidatePath("/sitemap.xml"); } catch { /* noop */ }
  return ok({ published: true, at: ts, url: `/p/${row.slug}` });
}
