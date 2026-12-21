import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity, slugifyExtra } from "@/lib/cms/api";
import { connectDb, now, J } from "@/lib/cms/db";
import { Page, nextId } from "@/lib/cms/models";
import { sanitizeBlock, hydratePage, type Block } from "@/lib/cms/blocks";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* GET — list all pages, or ?id= for one */
export async function GET(req: Request) {
  const g = await guard("pages.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  await connectDb();
  if (id) {
    const doc = await Page.findById(int(id)).exec();
    if (!doc) return fail("Page not found.", 404);
    return ok({ page: hydratePage(doc.toObject() as Record<string, unknown>), canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
  }
  const docs = await Page.find({}).select("slug path title kind status has_draft updated_at published_at noindex").sort({ updated_at: -1 }).exec();
  return ok({ pages: docs.map((d) => { const r = d.toObject() as Record<string, unknown>; return { ...r, noindex: !!r.noindex, has_draft: !!r.has_draft }; }), canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

/* POST — create a custom page */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("pages.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const title = str(b.title, 200);
  if (title.length < 2) return fail("Page title is required.", 422);
  const slug = slugifyExtra(str(b.slug, 100) || title);
  if (!slug) return fail("Slug is required.", 422);
  await connectDb();
  if (await Page.findOne({ slug }).select("_id").exec()) return fail("A page with this slug already exists.", 409);
  const blocks = (Array.isArray(b.blocks) ? b.blocks : []).map(sanitizeBlock).filter(Boolean) as Block[];
  const created = await Page.create({
    _id: await nextId("pages"),
    slug,
    path: `/p/${slug}`,
    title,
    kind: "custom",
    blocks_draft: J(blocks),
    blocks_published: "[]",
    has_draft: 1,
    status: "draft",
    meta_title: str(b.metaTitle, 200) || null,
    meta_description: str(b.metaDescription, 400) || null,
    canonical: str(b.canonical, 300) || null,
    og_title: str(b.ogTitle, 200) || null,
    og_description: str(b.ogDescription, 400) || null,
    og_image: str(b.ogImage, 500) || null,
    noindex: b.noindex ? 1 : 0,
    created_at: now(),
    updated_at: now(),
    published_at: null,
  });
  const id = Number(created._id);
  const { ip } = await requestMeta();
  await logActivity(g.user, "page.create", "page", id, `Created page "${title}" (draft)`, ip);
  void revalidatePath;
  return ok({ id, slug }, 201);
}
