import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, now, J } from "@/lib/cms/db";
import { Page } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";
import { sanitizeBlock, hydratePage, type Block } from "@/lib/cms/blocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** GET — one page with draft + published blocks (same shape as GET /api/admin/pages?id=). */
export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("pages.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const doc = await Page.findById(int(id)).exec();
  if (!doc) return fail("Page not found.", 404);
  return ok({ page: hydratePage(doc.toObject() as Record<string, unknown>), canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

/** PUT — save draft (structured blocks + SEO fields). Never publishes. */
export async function PUT(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("pages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const existing = await Page.findById(n).exec();
  if (!existing) return fail("Page not found.", 404);
  const title = "title" in b ? str(b.title, 200) : (existing.title as string);
  if (title.length < 2) return fail("Page title is required.", 422);
  const blocks = "blocks" in b ? ((Array.isArray(b.blocks) ? b.blocks : []).map(sanitizeBlock).filter(Boolean) as Block[]) : null;

  await Page.findByIdAndUpdate(n, {
    $set: {
      title,
      blocks_draft: blocks ? J(blocks) : (existing.blocks_draft as string),
      has_draft: blocks ? 1 : (existing.has_draft as number),
      meta_title: "metaTitle" in b ? str(b.metaTitle, 200) || null : (existing.meta_title as string | null),
      meta_description: "metaDescription" in b ? str(b.metaDescription, 400) || null : (existing.meta_description as string | null),
      canonical: "canonical" in b ? str(b.canonical, 300) || null : (existing.canonical as string | null),
      og_title: "ogTitle" in b ? str(b.ogTitle, 200) || null : (existing.og_title as string | null),
      og_description: "ogDescription" in b ? str(b.ogDescription, 400) || null : (existing.og_description as string | null),
      og_image: "ogImage" in b ? str(b.ogImage, 500) || null : (existing.og_image as string | null),
      noindex: "noindex" in b ? (b.noindex ? 1 : 0) : (existing.noindex as number),
      updated_at: now(),
    },
  }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "page.update", "page", n, `Saved draft for page "${title}"`, ip);
  return ok({ id: n });
}

/** DELETE — remove a custom page (and its public route) */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("pages.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await Page.findById(n).select("title slug").exec();
  if (!row) return fail("Page not found.", 404);
  await Page.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "page.delete", "page", n, `Deleted page "${row.title}"`, ip);
  try { revalidatePath(`/p/${row.slug}`); } catch { /* noop */ }
  return ok({ deleted: true });
}
