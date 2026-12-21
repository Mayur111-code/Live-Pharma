import { fail, ok, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import { createSession, hashPassword, passwordIssues, setSessionCookie, userCount, requestMeta } from "@/lib/cms/auth";
import { connectDb, now } from "@/lib/cms/db";
import { User, nextId } from "@/lib/cms/models";
import { ensureSeed } from "@/lib/cms/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** First-run only: creates the single Super Admin when no users exist. Disabled afterwards. */
export async function POST(req: Request) {
  try {
    await ensureSeed();
  } catch {
    /* ignore */
  }
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  if ((await userCount()) > 0) return fail("Setup has already been completed. Please sign in.", 409);

  const body = await readJson<{ name?: string; email?: string; password?: string }>(req);
  const name = (body?.name || "").trim().slice(0, 120);
  const email = (body?.email || "").trim().toLowerCase();
  const password = body?.password || "";

  if (name.length < 2) return fail("Please enter your name.", 422);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Enter a valid email address.", 422);
  const pi = passwordIssues(password);
  if (pi) return fail(pi, 422);

  await connectDb();
  const user = await User.create({
    _id: await nextId("users"),
    name,
    email,
    password_hash: hashPassword(password),
    role: "super_admin",
    active: 1,
    created_at: now(),
    updated_at: now(),
  });
  const id = Number(user._id);

  const { ip, ua } = await requestMeta();
  const { token, expires } = await createSession(id, ip, ua);
  await setSessionCookie(token, expires);
  await logActivity({ id, name }, "setup", "user", id, `First Super Admin created: ${name} <${email}>`, ip);
  return ok({ user: { id, name, email, role: "super_admin" } });
}
