import { fail, ok, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import { requestMeta, rateLimit } from "@/lib/cms/auth";
import { connectDb, now } from "@/lib/cms/db";
import { User, PasswordReset } from "@/lib/cms/models";
import crypto from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Forgot-password: generates a single-use reset token (30 min TTL).
 * Delivery: if RESET_WEBHOOK_URL (or ENQUIRY_WEBHOOK_URL) is configured, the
 * reset link is POSTed there for emailing; otherwise the link is written to
 * the server log and — when ADMIN_RESET_SHOW_LINK=1 (development only) — returned
 * in the response so the operator can complete the flow.
 */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const body = await readJson<{ email?: string }>(req);
  const email = (body?.email || "").trim().toLowerCase();
  const { ip } = await requestMeta();
  if (!rateLimit(`forgot:${ip}`, 10, 15 * 60 * 1000)) return fail("Too many requests. Try again later.", 429);

  // Always answer the same way to avoid account enumeration
  const answer = ok({ sent: true });
  if (!email) return fail("Enter your email address.", 422);

  await connectDb();
  const user = await User.findOne({ email }).select("name email active").exec();
  if (!user || !user.active) return answer;
  const userId = Number(user._id);

  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  await PasswordReset.deleteMany({ user_id: userId });
  await PasswordReset.create({ _id: tokenHash, user_id: userId, expires_at: expires, used_at: null, created_at: now() });

  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.livepharma.in";
  const link = `${base.replace(/\/$/, "")}/admin/reset?token=${token}`;
  const hook = process.env.RESET_WEBHOOK_URL || process.env.ENQUIRY_WEBHOOK_URL;
  let delivered = false;
  if (hook) {
    try {
      const r = await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "password_reset", email: user.email, name: user.name, link, expiresMinutes: 30 }),
      });
      delivered = r.ok;
    } catch (e) {
      console.error("[auth] reset webhook failed", e);
    }
  }
  if (!delivered) console.info("[auth] password reset link:", link);
  await logActivity({ id: userId, name: user.name as string }, "password.reset_requested", "user", userId, `Password reset requested for ${user.email}`, ip);

  if (process.env.ADMIN_RESET_SHOW_LINK === "1" && !delivered) {
    return ok({ sent: true, devResetLink: link });
  }
  return answer;
}
