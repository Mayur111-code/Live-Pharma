import { guard, ok, fail, readJson, sameOrigin, str, logActivity } from "@/lib/cms/api";
import { connectDb, now, J, parseJson } from "@/lib/cms/db";
import { Setting } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";
import { revalidatePath } from "next/cache";
import { SETTINGS_DEFAULTS, SETTINGS_META } from "@/lib/cms/content-registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function merged(key: string) {
  const row = await Setting.findById(key).select("value updated_at").exec();
  const def = SETTINGS_DEFAULTS[key]?.() ?? {};
  const val = row ? { ...(def as object), ...parseJson<Record<string, unknown>>(row.value as string, {}) } : def;
  return { key, value: val, updatedAt: row?.updated_at ?? null };
}

export async function GET(req: Request) {
  const g = await guard("settings.view");
  if (!("user" in g)) return g;
  const url = new URL(req.url);
  const key = url.searchParams.get("key") || "";
  await connectDb();
  if (key) {
    if (!(key in SETTINGS_DEFAULTS)) return fail("Unknown settings group.", 404);
    return ok({ ...(await merged(key)), meta: SETTINGS_META[key] });
  }
  const groups = await Promise.all(Object.keys(SETTINGS_DEFAULTS).map((k) => merged(k)));
  return ok({
    groups,
    meta: SETTINGS_META,
    canManage: ["super_admin", "admin"].includes(g.user.role),
  });
}

/* PUT — save one settings group (merge over defaults; only allowed keys) */
export async function PUT(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("settings.manage");
  if (!("user" in g)) return g;
  const b = await readJson<{ key?: string; value?: Record<string, unknown> }>(req);
  const key = str(b?.key, 40);
  if (!(key in SETTINGS_DEFAULTS)) return fail("Unknown settings group.", 422);
  if (!b?.value || typeof b.value !== "object") return fail("Missing value.", 422);

  await connectDb();
  const existingRow = await Setting.findById(key).select("value").exec();
  const existing = existingRow ? parseJson<Record<string, unknown>>(existingRow.value as string, {}) : {};
  // whitelist merge: only keys present in defaults are accepted
  const def = SETTINGS_DEFAULTS[key]() as Record<string, unknown>;
  const mergedVal: Record<string, unknown> = { ...existing };
  for (const k of Object.keys(def)) {
    if (k in b.value) {
      const incoming = b.value[k];
      if (typeof incoming === typeof def[k] || def[k] === null || incoming === null) mergedVal[k] = typeof incoming === "string" ? incoming.slice(0, 4000) : incoming;
      else if (typeof def[k] === "object") mergedVal[k] = incoming;
    }
  }
  await Setting.findOneAndUpdate({ _id: key }, { $set: { value: J(mergedVal), updated_at: now() } }, { upsert: true }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "settings.update", "settings", key, `Updated settings: ${SETTINGS_META[key]?.label ?? key}`, ip);
  try { revalidatePath("/", "layout"); } catch { /* noop */ }
  return ok({ key, value: mergedVal });
}
