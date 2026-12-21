import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Media } from "@/lib/cms/models";
import { deleteStoredFile, mediaDependencies } from "@/lib/cms/storage";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** PATCH — update alt / title */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("media.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<{ alt?: string; title?: string }>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const row = await Media.findById(n).exec();
  if (!row) return fail("Asset not found.", 404);
  const alt = "alt" in b ? str(b.alt, 300) : (row.alt as string);
  const title = "title" in b ? str(b.title, 200) : (row.title as string);
  await Media.findByIdAndUpdate(n, { $set: { alt, title } }).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "media.update", "media", n, `Updated metadata for ${row.name}`, ip);
  return ok({ alt, title });
}

/** GET ?check=1 → dependency report before deletion */
export async function GET(req: Request, { params }: Ctx) {
  const g = await guard("media.view");
  if (!("user" in g)) return g;
  const { id } = await params;
  await connectDb();
  const row = await Media.findById(int(id)).exec();
  if (!row) return fail("Asset not found.", 404);
  return ok({ dependencies: await mediaDependencies(row.url as string) });
}

/** DELETE — blocked while referenced unless ?force=1 */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("media.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "1";
  await connectDb();
  const row = await Media.findById(n).exec();
  if (!row) return fail("Asset not found.", 404);

  const deps = await mediaDependencies(row.url as string);
  if (deps.length && !force) {
    return fail(`This asset is in use (${deps.length} reference${deps.length === 1 ? "" : "s"}). Remove those references first, or confirm forced deletion.`, 409, { dependencies: deps });
  }
  await deleteStoredFile(row.provider as string, row.url as string, row.file_id as string | null);
  await Media.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "media.delete", "media", n, `Deleted media ${row.name}${deps.length ? ` (forced, ${deps.length} references)` : ""}`, ip);
  void now;
  return ok({ deleted: true });
}
