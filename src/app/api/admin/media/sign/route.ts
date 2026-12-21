import { guard, ok, fail } from "@/lib/cms/api";
import { imagekitAuthParams, imagekitConfigured } from "@/lib/cms/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Signed upload parameters for direct-to-ImageKit uploads from the admin browser. */
export async function GET() {
  const g = await guard("media.manage");
  if (!("user" in g)) return g;
  if (!imagekitConfigured()) return fail("ImageKit is not configured on this server; uploads are stored locally instead.", 503);
  return ok({ auth: imagekitAuthParams() });
}
