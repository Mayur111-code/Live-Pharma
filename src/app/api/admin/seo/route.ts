import { guard, ok, fail, readJson, sameOrigin, str, logActivity } from "@/lib/cms/api";
import { connectDb, now, parseJson, J } from "@/lib/cms/db";
import { Setting, BlogPost, Product, Page } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";
import { SEO_DEFAULT } from "@/lib/cms/defaults-home";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Page-level SEO overrides stored in settings key "seoPages":
 *  { [path]: { title, description, canonical, ogTitle, ogDescription, ogImage, noindex } } */
async function readOverrides(): Promise<Record<string, Record<string, unknown>>> {
  const row = await Setting.findById("seoPages").select("value").exec();
  return row ? parseJson(row.value as string, {}) : {};
}

export async function GET() {
  const g = await guard("seo.view");
  if (!("user" in g)) return g;
  await connectDb();
  const defaultsRow = await Setting.findById("seo").select("value").exec();
  const defaults = { ...SEO_DEFAULT, ...(defaultsRow ? parseJson<Record<string, unknown>>(defaultsRow.value as string, {}) : {}) };
  const overrides = await readOverrides();
  const posts = await BlogPost.find({}).select("slug title meta_title meta_description og_image").sort({ updated_at: -1 }).exec();
  const products = await Product.find({ status: "published" }).select("name seo_title seo_description canonical").sort({ name: 1 }).limit(300).exec();
  const pages = await Page.find({}).select("slug title meta_title meta_description canonical og_image noindex").sort({ updated_at: -1 }).exec();
  return ok({ defaults, overrides, posts, products, pages, canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

/* PUT — { path, ...fields } to set an override, or { path: "" , ...} to clear; { defaults: {...} } updates global SEO defaults */
export async function PUT(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("seo.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const { ip } = await requestMeta();

  if (b.defaults && typeof b.defaults === "object") {
    const cur = await Setting.findById("seo").select("value").exec();
    const existing = cur ? parseJson<Record<string, unknown>>(cur.value as string, {}) : {};
    const incoming = b.defaults as Record<string, unknown>;
    const merged: Record<string, unknown> = { ...existing };
    for (const k of Object.keys(SEO_DEFAULT)) {
      if (k in incoming) merged[k] = typeof incoming[k] === "string" ? (incoming[k] as string).slice(0, 1000) : incoming[k];
    }
    await Setting.findOneAndUpdate({ _id: "seo" }, { $set: { value: J(merged), updated_at: now() } }, { upsert: true }).exec();
    await logActivity(g.user, "seo.defaults", "seo", "seo", "Updated default SEO settings", ip);
    try { revalidatePath("/", "layout"); } catch { /* noop */ }
    return ok({ defaults: merged });
  }

  const path = str(b.path, 200);
  if (!path.startsWith("/")) return fail("Page path must start with /.", 422);
  const overrides = await readOverrides();
  const clean: Record<string, unknown> = {};
  for (const k of ["title", "description", "canonical", "ogTitle", "ogDescription", "ogImage"]) {
    if (k in b) clean[k] = str(b[k], 500);
  }
  if ("noindex" in b) clean.noindex = !!b.noindex;
  const isEmpty = Object.values(clean).every((v) => v === "" || v === false || v === undefined);
  if (isEmpty) delete overrides[path];
  else overrides[path] = clean;
  await Setting.findOneAndUpdate({ _id: "seoPages" }, { $set: { value: J(overrides), updated_at: now() } }, { upsert: true }).exec();
  await logActivity(g.user, "seo.update", "seo", path, `${isEmpty ? "Cleared" : "Updated"} SEO override for ${path}`, ip);
  try { revalidatePath(path); revalidatePath("/", "layout"); } catch { /* noop */ }
  return ok({ path, cleared: isEmpty });
}
