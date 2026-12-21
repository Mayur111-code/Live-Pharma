import { guard, ok, fail, readJson, sameOrigin, str, logActivity } from "@/lib/cms/api";
import { connectDb, now, J } from "@/lib/cms/db";
import { SiteContent } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KEY_RE = /^[a-zA-Z][a-zA-Z0-9]{1,60}$/;
const PATH_FOR_KEY: Record<string, string> = {
  homeHero: "/", homeIntroduction: "/", homeExpertise: "/", homeUniverse: "/", homeCapabilities: "/", homeQuality: "/", homeGlobal: "/", homeFinalCta: "/", homeSections: "/",
  aboutContent: "/about", servicesContent: "/services", industriesContent: "/industries", qualityPageContent: "/quality-compliance", globalPageContent: "/global-presence",
  resourcesPageContent: "/resources", contactPageContent: "/contact", quotePageContent: "/request-a-quote", productsPageContent: "/products",
};

export async function GET(req: Request) {
  const g = await guard("content.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const key = url.searchParams.get("key") || "";
  await connectDb();
  if (key) {
    const row = await SiteContent.findById(key).select("value updated_at").exec();
    return ok({ key, value: row ? JSON.parse(row.value as string) : null, updatedAt: row?.updated_at ?? null });
  }
  const rows = await SiteContent.find({}).select("value updated_at").sort({ _id: 1 }).exec();
  return ok({ keys: rows.map((r) => ({ key: r._id, updated_at: r.updated_at, bytes: String(r.value ?? "").length })), canManage: ["super_admin", "admin", "content_manager"].includes(g.user.role) });
}

/* PUT — save a site_content key (JSON value), then revalidate the affected public paths */
export async function PUT(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("content.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ key?: string; value?: unknown }>(req);
  const key = str(b?.key, 60);
  if (!KEY_RE.test(key)) return fail("Invalid content key.", 422);
  if (b?.value === undefined || b?.value === null) return fail("Missing value.", 422);
  await connectDb();
  await SiteContent.findOneAndUpdate({ _id: key }, { $set: { value: J(b.value), updated_at: now() } }, { upsert: true }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "content.update", "content", key, `Updated website content “${key}”`, ip);
  const path = PATH_FOR_KEY[key];
  try {
    if (path) revalidatePath(path);
    revalidatePath("/", "layout");
  } catch { /* revalidate best-effort */ }
  return ok({ key, savedAt: now() });
}
