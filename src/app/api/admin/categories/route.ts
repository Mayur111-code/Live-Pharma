import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity, slugifyExtra } from "@/lib/cms/api";
import { connectDb, now, J, parseJson } from "@/lib/cms/db";
import { Category, Product, nextId } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const g = await guard("products.view");
  if (!("user" in g)) return g;
  await connectDb();
  const rows = await Category.find({}).sort({ sort: 1, _id: 1 }).exec();
  const counts = await Product.aggregate([
    { $group: { _id: "$category", c: { $sum: 1 }, pub: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } } } },
  ]);
  const map = new Map(counts.map((c: any) => [c._id, c]));
  return ok({
    categories: rows.map((doc) => {
      const r = doc.toObject() as Record<string, unknown>;
      return {
        ...r,
        description: parseJson<string[]>(r.description as string, []),
        examples: parseJson<string[]>(r.examples as string, []),
        families: parseJson<string[]>(r.families as string, []),
        notes: parseJson<string[]>(r.notes as string, []),
        active: !!r.active,
        productCount: map.get(r.slug as string)?.c ?? 0,
        publishedCount: map.get(r.slug as string)?.pub ?? 0,
      };
    }),
    canManage: ["super_admin", "admin"].includes(g.user.role),
  });
}

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("categories.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const name = str(b.name, 160);
  const display = str(b.display, 80) || name;
  if (name.length < 2) return fail("Category name is required.", 422);
  const slug = slugifyExtra(str(b.slug, 80) || display);
  if (!slug) return fail("Slug is required.", 422);
  await connectDb();
  if (await Category.findOne({ slug }).select("_id").exec()) return fail("A category with this slug already exists.", 409);
  const maxAgg = await Category.aggregate([{ $group: { _id: null, m: { $max: "$sort" } } }]);
  const maxSort = Number(maxAgg[0]?.m ?? 0);
  const idx = str(b.idx, 4) || String(Math.floor(maxSort / 10) + 1).padStart(2, "0");
  await Category.create({
    _id: await nextId("categories"),
    slug,
    sort: int(b.sort, maxSort + 10),
    idx,
    code: str(b.code, 40) || display,
    name,
    display,
    tagline: str(b.tagline, 200),
    summary: str(b.summary, 500),
    description: J(parseList(b.description)),
    image: str(b.image, 500),
    image_alt: str(b.imageAlt, 300),
    examples: J(parseList(b.examples)),
    families: J(parseList(b.families)),
    notes: J(parseList(b.notes)),
    active: b.active === false ? 0 : 1,
    created_at: now(),
    updated_at: now(),
  });
  const { ip } = await requestMeta();
  await logActivity(g.user, "category.create", "category", slug, `Created category "${name}"`, ip);
  return ok({ slug }, 201);
}
