import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity, slugifyExtra } from "@/lib/cms/api";
import { connectDb, now, J, containsRegex } from "@/lib/cms/db";
import { BlogPost, nextId } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const g = await guard("blog.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const status = url.searchParams.get("status") || "";
  await connectDb();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const rx = containsRegex(q);
    filter.$or = [{ title: rx }, { slug: rx }, { category: rx }];
  }
  const docs = await BlogPost.find(filter)
    .select("slug title category author cover_image status published_at scheduled_for updated_at created_at")
    .exec();
  // ORDER BY COALESCE(published_at, updated_at) DESC — done in JS (small dataset)
  docs.sort((a, b) => {
    const da = (a.published_at as string) ?? (a.updated_at as string) ?? "";
    const db = (b.published_at as string) ?? (b.updated_at as string) ?? "";
    return db.localeCompare(da);
  });
  const rows = docs.map((d) => d.toObject() as Record<string, unknown>);
  const counts = await BlogPost.aggregate([{ $group: { _id: "$status", c: { $sum: 1 } } }]);
  const categories = Array.from(new Set(rows.map((r) => r.category as string).filter(Boolean)));
  return ok({ posts: rows, statusCounts: Object.fromEntries(counts.map((c: any) => [c._id, c.c])), categories, canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("blog.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const title = str(b.title, 200);
  if (title.length < 3) return fail("Title is required.", 422);
  await connectDb();
  let slug = slugifyExtra(str(b.slug, 120) || title);
  if (!slug) return fail("Could not derive a slug.", 422);
  if (await BlogPost.findOne({ slug }).select("_id").exec()) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const status = ["draft", "published", "scheduled"].includes(str(b.status)) ? str(b.status) : "draft";
  const scheduledFor = str(b.scheduledFor, 40) || null;
  if (status === "scheduled" && !scheduledFor) return fail("Pick a schedule date/time for scheduled posts.", 422);
  const created = await BlogPost.create({
    _id: await nextId("blog_posts"),
    slug,
    title,
    excerpt: str(b.excerpt, 500) || null,
    category: str(b.category, 80) || "Buyer's Guide",
    tags: J(parseList(b.tags)),
    author: str(b.author, 120) || "LIVE PHARMA Desk",
    cover_image: str(b.coverImage, 500) || null,
    cover_alt: str(b.coverAlt, 300) || null,
    intro: str(b.intro, 2000) || null,
    sections: J(Array.isArray(b.sections) ? b.sections : []),
    takeaway: str(b.takeaway, 600) || null,
    read_time: str(b.readTime, 40) || null,
    status,
    published_at: status === "published" ? now() : null,
    scheduled_for: scheduledFor,
    meta_title: str(b.metaTitle, 200) || null,
    meta_description: str(b.metaDescription, 400) || null,
    og_image: str(b.ogImage, 500) || null,
    created_at: now(),
    updated_at: now(),
  });
  const id = Number(created._id);
  const { ip } = await requestMeta();
  await logActivity(g.user, "blog.create", "post", id, `Created article "${title}" (${status})`, ip);
  if (status === "published") { try { revalidatePath("/resources"); revalidatePath(`/resources/${slug}`); } catch { /* noop */ } }
  return ok({ id, slug }, 201);
}
