import { guard, ok, fail, readJson, sameOrigin, str, int, parseList, logActivity, slugifyExtra } from "@/lib/cms/api";
import { connectDb, now, J } from "@/lib/cms/db";
import { Category, Product } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("categories.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const existing = await Category.findOne({ slug: id }).exec();
  if (!existing) return fail("Category not found.", 404);

  const name = str(b.name, 160);
  if (name.length < 2) return fail("Category name is required.", 422);
  const display = str(b.display, 80) || name;

  await Category.updateOne(
    { slug: id },
    {
      $set: {
        idx: str(b.idx, 4) || (existing.idx as string),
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
        sort: int(b.sort, existing.sort as number),
        updated_at: now(),
      },
    }
  ).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "category.update", "category", id, `Updated category "${name}"`, ip);
  void slugifyExtra;
  return ok({ slug: id });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("categories.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const existing = await Category.findOne({ slug: id }).exec();
  if (!existing) return fail("Category not found.", 404);
  const count = await Product.countDocuments({ category: id });
  if (count > 0) {
    return fail(`This category still holds ${count} product${count === 1 ? "" : "s"}. Move or archive them first, or deactivate the category instead.`, 409);
  }
  const total = await Category.countDocuments();
  if (total <= 1) return fail("At least one category must remain.", 409);
  await Category.deleteOne({ slug: id }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "category.delete", "category", id, `Deleted category "${existing.name}"`, ip);
  return ok({ deleted: true });
}
