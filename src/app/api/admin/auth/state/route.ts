import { ok } from "@/lib/cms/api";
import { userCount, getCurrentUser } from "@/lib/cms/auth";
import { ensureSeed } from "@/lib/cms/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public auth state used by login/setup pages: whether first-run setup is needed. */
export async function GET() {
  try {
    await ensureSeed();
  } catch { /* noop */ }
  const userCountValue = await userCount();
  const user = await getCurrentUser();
  return ok({ userCount: userCountValue, signedIn: !!user });
}
