import { fail, ok, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import { hashPassword, passwordIssues, rateLimit, requestMeta } from "@/lib/cms/auth";
import { connectDb, now } from "@/lib/cms/db";
import { User, PasswordReset, Session } from "@/lib/cms/models";
import crypto from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const { ip } = await requestMeta();
  if (!rateLimit(`reset:${ip}`, 10, 15 * 60 * 1000)) return fail("Too many requests. Try again later.", 429);

  const body = await readJson<{ token?: string; password?: string }>(req);
  const token = body?.token || "";
  const password = body?.password || "";
  if (!token) return fail("Reset token missing.", 422);
  const pi = passwordIssues(password);
  if (pi) return fail(pi, 422);

  await connectDb();
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const row = await PasswordReset.findById(tokenHash).exec();
  if (!row) return fail("This reset link is invalid.", 400);
  if (row.used_at) return fail("This reset link has already been used.", 400);
  if (new Date(row.expires_at as string).getTime() < Date.now()) return fail("This reset link has expired. Request a new one.", 400);
  const userId = Number(row.user_id);

  await User.findByIdAndUpdate(userId, { $set: { password_hash: hashPassword(password), updated_at: now() } }).exec();
  await PasswordReset.findByIdAndUpdate(tokenHash, { $set: { used_at: now() } }).exec();
  // Invalidate all sessions for the user after a reset
  await Session.deleteMany({ user_id: userId });
  const u = await User.findById(userId).select("name").exec();
  await logActivity({ id: userId, name: u?.name as string | undefined }, "password.reset", "user", userId, `Password reset completed for ${u?.name ?? "user"}`, ip);
  return ok();
}
