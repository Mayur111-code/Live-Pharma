import { ok, fail, guard, str, readJson, sameOrigin, logActivity } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { User } from "@/lib/cms/models";
import { hashPassword, verifyPassword, passwordIssues, requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const g = await guard();
  if (!("user" in g)) return g;
  const { user } = g;
  await connectDb();
  const row = await User.findById(user.id).select("last_login_at created_at").exec();
  return ok({ user: { ...user, last_login_at: row?.last_login_at ?? null, created_at: row?.created_at ?? null } });
}

/** Update own profile / password */
export async function PATCH(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard();
  if (!("user" in g)) return g;
  const { user } = g;
  const body = await readJson<{ name?: string; currentPassword?: string; newPassword?: string }>(req);
  await connectDb();

  if (body?.newPassword) {
    const row = await User.findById(user.id).select("password_hash").exec();
    if (!row || !body.currentPassword || !verifyPassword(body.currentPassword, row.password_hash as string)) {
      return fail("Current password is incorrect.", 403);
    }
    const pi = passwordIssues(body.newPassword);
    if (pi) return fail(pi, 422);
    await User.findByIdAndUpdate(user.id, { $set: { password_hash: hashPassword(body.newPassword), updated_at: now() } }).exec();
    const { ip } = await requestMeta();
    await logActivity({ id: user.id, name: user.name }, "password.changed", "user", user.id, `${user.name} changed their password`, ip);
    return ok({ changed: "password" });
  }

  const name = str(body?.name, 120);
  if (name.length < 2) return fail("Name is required.", 422);
  await User.findByIdAndUpdate(user.id, { $set: { name, updated_at: now() } }).exec();
  return ok({ changed: "profile", name });
}
