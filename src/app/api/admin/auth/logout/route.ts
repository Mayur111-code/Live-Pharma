import { ok, fail, sameOrigin, logActivity } from "@/lib/cms/api";
import { clearSessionCookie, destroySessionByToken, getCurrentUser, getSessionToken, requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const user = await getCurrentUser();
  const token = await getSessionToken();
  await destroySessionByToken(token);
  await clearSessionCookie();
  if (user) {
    const { ip } = await requestMeta();
    await logActivity({ id: user.id, name: user.name }, "logout", "user", user.id, `${user.name} signed out`, ip);
  }
  return ok();
}
