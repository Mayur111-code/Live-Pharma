import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity } from "@/lib/cms/api";
import { connectDb, now, J, parseJson } from "@/lib/cms/db";
import { Product, Category, Enquiry, Quote } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

function rowToProduct(r: Record<string, unknown>) {
  return {
    ...r,
    descriptors: parseJson<string[]>(r.descriptors as string, []),
    applications: parseJson<string[]>(r.applications as string, []),
    documents: parseJson<unknown[]>(r.documents as string, []),
    gallery: parseJson<string[]>(r.gallery as string, []),
    related: parseJson<string[]>(r.related as string, []),
    featured: !!r.featured,
    seoTitle: r.seo_title ?? "",
    seoDescription: r.seo_description ?? "",
    imageAlt: r.image_alt ?? "",
    code: r.code ?? "",
    meta: r.meta ?? "",
    grade: r.grade ?? "",
    summary: r.summary ?? "",
    body: r.body ?? "",
    image: r.image ?? "",
    canonical: r.canonical ?? "",
  };
}

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard("products.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const doc = await Product.findById(id).exec();
  if (!doc) return fail("Product not found.", 404);
  const r = doc.toObject() as Record<string, unknown>;
  const cats = await Category.find({}).select("slug display name active").sort({ sort: 1 }).exec();
  const enquiries = await Enquiry.countDocuments({ product_id: id });
  const quotes = await Quote.countDocuments({ product: r.name as string });
  return ok({ product: rowToProduct(r), categories: cats, refs: { enquiries, quotes }, canManage: ["super_admin", "admin"].includes(g.user.role) });
}

/* PUT /api/admin/products/[id] — update */
export async function PUT(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("products.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const existing = await Product.findById(id).exec();
  if (!existing) return fail("Product not found.", 404);

  const name = str(b.name, 200);
  if (name.length < 2) return fail("Product name is required.", 422);
  const category = str(b.category, 60);
  if (!(await Category.findOne({ slug: category }).select("_id").exec())) return fail("Choose a valid category.", 422);
  const status = ["draft", "published", "archived"].includes(str(b.status)) ? str(b.status) : (existing.status as string);

  await Product.findByIdAndUpdate(id, {
    $set: {
      name,
      code: str(b.code, 80) || null,
      category,
      family: str(b.family, 120),
      meta: str(b.meta, 160) || null,
      descriptors: J(parseList(b.descriptors)),
      summary: str(b.summary, 600) || null,
      body: str(b.body, 6000) || null,
      grade: str(b.grade, 160) || null,
      applications: J(parseList(b.applications)),
      documents: J(Array.isArray(b.documents) ? b.documents : []),
      image: str(b.image, 500) || null,
      image_alt: str(b.imageAlt, 300) || null,
      gallery: J(parseList(b.gallery)),
      related: J(parseList(b.related)),
      seo_title: str(b.seoTitle, 200) || null,
      seo_description: str(b.seoDescription, 400) || null,
      canonical: str(b.canonical, 300) || null,
      status,
      featured: b.featured ? 1 : 0,
      sort: int(b.sort, 0),
      updated_at: now(),
      published_at: status === "published" ? (existing.published_at as string) || now() : (existing.published_at as string | null),
    },
  }).exec();
  const { ip } = await requestMeta();
  const statusChanged = status !== existing.status;
  await logActivity(g.user, "product.update", "product", id, `Updated product "${name}"${statusChanged ? ` → ${status}` : ""}`, ip);
  return ok({ id });
}

/* DELETE — hard delete only when unreferenced; otherwise archive. */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("products.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const existing = await Product.findById(id).exec();
  if (!existing) return fail("Product not found.", 404);

  const refs = await Enquiry.countDocuments({ product_id: id });
  const { ip } = await requestMeta();
  if (refs > 0) {
    await Product.findByIdAndUpdate(id, { $set: { status: "archived", updated_at: now() } }).exec();
    await logActivity(g.user, "product.archive", "product", id, `Archived "${existing.name}" (${refs} linked enquiries preserved)`, ip);
    return ok({ archived: true, message: `Product archived — ${refs} linked enquir${refs === 1 ? "y" : "ies"} kept intact.` });
  }
  await Product.findByIdAndDelete(id).exec();
  await logActivity(g.user, "product.delete", "product", id, `Deleted product "${existing.name}"`, ip);
  return ok({ deleted: true });
}
