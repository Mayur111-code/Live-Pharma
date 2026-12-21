import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity } from "@/lib/cms/api";
import { connectDb, now, J, parseJson } from "@/lib/cms/db";
import { BlogPost } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

function hydrate(r: Record<string, unknown>) {
  return {
    ...r,
    tags: parseJson<string[]>(r.tags as string, []),
    sections: parseJson<{ heading: string; body: string }[]>(r.sections as string, []),
    coverImage: r.cover_image ?? "",
    coverAlt: r.cover_alt ?? "",
    metaTitle: r.meta_title ?? "",
    metaDescription: r.meta_description ?? "",
    ogImage: r.og_image ?? "",
    readTime: r.read_time ?? "",
    takeaway: r.takeaway ?? "",
    intro: r.intro ?? "",
    excerpt: r.excerpt ?? "",
    scheduledFor: r.scheduled_for ?? "",
  };
}

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("blog.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const doc = await BlogPost.findById(int(id)).exec();
  if (!doc) return fail("Article not found.", 404);
  return ok({ post: hydrate(doc.toObject() as Record<string, unknown>), canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("blog.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const existing = await BlogPost.findById(n).exec();
  if (!existing) return fail("Article not found.", 404);
  const title = str(b.title, 200);
  if (title.length < 3) return fail("Title is required.", 422);
  const status = ["draft", "published", "scheduled"].includes(str(b.status)) ? str(b.status) : (existing.status as string);
  const scheduledFor = str(b.scheduledFor, 40) || null;
  if (status === "scheduled" && !scheduledFor) return fail("Pick a schedule date/time for scheduled posts.", 422);

  await BlogPost.findByIdAndUpdate(n, {
    $set: {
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
      published_at: status === "published" ? (existing.published_at as string) || now() : (existing.published_at as string | null),
      scheduled_for: scheduledFor,
      meta_title: str(b.metaTitle, 200) || null,
      meta_description: str(b.metaDescription, 400) || null,
      og_image: str(b.ogImage, 500) || null,
      updated_at: now(),
    },
  }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "blog.update", "post", n, `Updated article "${title}" (${status})`, ip);
  try {
    revalidatePath("/resources");
    revalidatePath(`/resources/${existing.slug}`);
  } catch { /* noop */ }
  return ok({ id: n });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("blog.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  await connectDb();
  const row = await BlogPost.findById(n).select("title slug").exec();
  if (!row) return fail("Article not found.", 404);
  await BlogPost.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "blog.delete", "post", n, `Deleted article "${row.title}"`, ip);
  try { revalidatePath("/resources"); revalidatePath(`/resources/${row.slug}`); } catch { /* noop */ }
  return ok({ deleted: true });
}
