import { fail, ok, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import {
  verifyPassword,
  createSession,
  setSessionCookie,
  loginRateLimited,
  recordLoginAttempt,
  requestMeta,
  userCount,
} from "@/lib/cms/auth";
import { connectDb, now } from "@/lib/cms/db";
import { User, Session } from "@/lib/cms/models";
import { ensureSeed } from "@/lib/cms/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await ensureSeed();
  } catch {
    /* ignore */
  }
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  if ((await userCount()) === 0) return fail("No admin account exists yet. Complete first-run setup first.", 409);

  const body = await readJson<{ email?: string; password?: string }>(req);
  const email = (body?.email || "").trim().toLowerCase();
  const password = body?.password || "";
  if (!email || !password) return fail("Email and password are required.", 422);

  const { ip, ua } = await requestMeta();
  const rl = await loginRateLimited(email, ip);
  if (rl.limited) {
    return fail(`Too many failed attempts. Please wait about ${rl.retryAfterMin} minutes and try again.`, 429);
  }

  await connectDb();
  const user = await User.findOne({ email }).exec();

  const generic = "Incorrect email or password.";
  if (!user) {
    await recordLoginAttempt(email, ip, false);
    return fail(generic, 401);
  }
  if (!user.active) {
    await recordLoginAttempt(email, ip, false);
    return fail("This account has been deactivated. Contact a Super Admin.", 403);
  }
  if (!verifyPassword(password, user.password_hash as string)) {
    await recordLoginAttempt(email, ip, false);
    return fail(generic, 401);
  }

  await recordLoginAttempt(email, ip, true);
  await User.findByIdAndUpdate(user._id, { $set: { last_login_at: now() } }).exec();
  // prune expired sessions for this user
  await Session.deleteMany({ expires_at: { $lt: now() } });
  const { token, expires } = await createSession(Number(user._id), ip, ua);
  await setSessionCookie(token, expires);
  await logActivity({ id: Number(user._id), name: user.name as string }, "login", "user", Number(user._id), `${user.name} signed in`, ip);

  return ok({ user: { id: Number(user._id), name: user.name, email: user.email, role: user.role } });
}
