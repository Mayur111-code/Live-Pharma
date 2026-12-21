import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity, csvResponse } from "@/lib/cms/api";
import { connectDb, now, J, parseJson, containsRegex } from "@/lib/cms/db";
import { Product, Category } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* GET /api/admin/products — list with search, filters, sort, pagination, or export=csv */
export async function GET(req: Request) {
  const g = await guard("products.view");
  if (!("user" in g)) return g;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const category = url.searchParams.get("category") || "";
  const status = url.searchParams.get("status") || "";
  const sort = url.searchParams.get("sort") || "updated";
  const page = Math.max(1, int(url.searchParams.get("page"), 1));
  const perPage = Math.min(100, Math.max(10, int(url.searchParams.get("perPage"), 20)));
  const exportCsv = url.searchParams.get("export") === "csv";

  await connectDb();
  const filter: Record<string, unknown> = {};
  if (q) {
    const rx = containsRegex(q);
    filter.$or = [{ name: rx }, { _id: rx }, { family: rx }, { code: rx }];
  }
  if (category) filter.category = category;
  if (status) filter.status = status;

  const sortObj: Record<string, 1 | -1> =
    sort === "name" ? { name: 1 } : sort === "added" ? { created_at: -1 } : sort === "category" ? { category: 1 } : { updated_at: -1 };

  if (exportCsv) {
    if (!g.user || !["super_admin", "admin"].includes(g.user.role)) return fail("Not permitted.", 403);
    const rows = await Product.find(filter).sort(sortObj).exec();
    await logActivity(g.user, "export.products", "product", null, `Exported ${rows.length} products to CSV`);
    return csvResponse(
      ["id", "name", "code", "category", "family", "meta", "grade", "descriptors", "status", "featured", "updated_at"],
      rows.map((r: any) => [
        r.id as string,
        r.name as string,
        r.code as string,
        r.category as string,
        r.family as string,
        r.meta as string,
        r.grade as string,
        parseJson<string[]>(r.descriptors as string, []).join("; "),
        r.status as string,
        r.featured ? "yes" : "no",
        r.updated_at as string,
      ]),
      `live-pharma-products-${new Date().toISOString().slice(0, 10)}.csv`
    );
  }

  const total = await Product.countDocuments(filter);
  const rows = await Product.find(filter)
    .select("name code category family meta grade status featured image updated_at created_at")
    .sort(sortObj)
    .limit(perPage)
    .skip((page - 1) * perPage)
    .exec();

  const cats = await Category.find({}).select("slug display idx active").sort({ sort: 1 }).exec();
  const counts = await Product.aggregate([{ $group: { _id: "$status", c: { $sum: 1 } } }]);

  return ok({
    products: rows.map((r: any) => ({ ...r.toObject(), featured: !!r.featured })),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    categories: cats,
    statusCounts: Object.fromEntries(counts.map((c: any) => [c._id, c.c])),
    canManage: ["super_admin", "admin"].includes(g.user.role),
  });
}

/* POST /api/admin/products — create */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("products.manage");
  if (!("user" in g)) return g;

  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const name = str(b.name, 200);
  const category = str(b.category, 60);
  if (name.length < 2) return fail("Product name is required.", 422);
  await connectDb();
  const cat = await Category.findOne({ slug: category }).select("_id").exec();
  if (!cat) return fail("Choose a valid category.", 422);

  const id = str(b.id, 80) || `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  if (await Product.findById(id).select("_id").exec()) return fail("A product with this ID already exists.", 409);

  const status = ["draft", "published", "archived"].includes(str(b.status)) ? str(b.status) : "draft";
  await Product.create({
    _id: id,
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
    created_at: now(),
    updated_at: now(),
    published_at: status === "published" ? now() : null,
  });
  const { ip } = await requestMeta();
  await logActivity(g.user, "product.create", "product", id, `Created product "${name}" (${status})`, ip);
  return ok({ id }, 201);
}

/* PATCH /api/admin/products — bulk actions (publish / unpublish / archive / delete) */
export async function PATCH(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("products.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ action?: string; ids?: string[] }>(req);
  const ids = Array.isArray(b?.ids) ? b!.ids.map(String).filter(Boolean) : [];
  if (!ids.length) return fail("Select at least one product.", 422);
  const action = str(b?.action);
  if (!["publish", "unpublish", "archive", "draft", "delete"].includes(action)) return fail("Unknown bulk action.", 422);

  await connectDb();
  const { ip } = await requestMeta();
  const ts = now();
  let changed = 0;
  if (action === "delete") {
    const res = await Product.updateMany({ _id: { $in: ids } }, { $set: { status: "archived", updated_at: ts } }).exec();
    changed = res.matchedCount;
    await logActivity(g.user, "product.bulk_archive", "product", null, `Archived ${changed} product(s)`, ip);
  } else {
    const status = action === "publish" ? "published" : action === "archive" ? "archived" : "draft";
    const update: Record<string, unknown> =
      status === "published"
        ? [{ $set: { status, updated_at: ts, published_at: { $ifNull: ["$published_at", ts] } } }]
        : { $set: { status, updated_at: ts } };
    const res = await Product.updateMany({ _id: { $in: ids } }, update as any).exec();
    changed = res.matchedCount;
    await logActivity(g.user, `product.bulk_${action}`, "product", null, `Bulk ${status}: ${changed} product(s)`, ip);
  }
  return ok({ changed });
}
