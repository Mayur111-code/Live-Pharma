import { guard, ok, fail, readJson, sameOrigin, str, int, logActivity } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { User, Session, PasswordReset, NotificationRead, Enquiry, Quote, Message } from "@/lib/cms/models";
import { hashPassword, passwordIssues, requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };
const ROLES = ["super_admin", "admin", "content_manager", "sales_manager"];

async function activeSuperCount(excludeId?: number): Promise<number> {
  const filter: Record<string, unknown> = { role: "super_admin", active: 1 };
  if (excludeId) filter._id = { $ne: excludeId };
  return User.countDocuments(filter);
}

/** PATCH — update role/name/active or reset password (Super Admin only) */
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("users.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  await connectDb();
  const row = await User.findById(n).exec();
  if (!row) return fail("User not found.", 404);
  const { ip } = await requestMeta();

  // Guard: never remove the last active Super Admin (demotion or deactivation)
  const isTargetSuper = row.role === "super_admin" && row.active;
  const willLoseSuper = (str(b.role) && str(b.role) !== "super_admin" && ROLES.includes(str(b.role))) || b.active === false;
  if (isTargetSuper && willLoseSuper && (await activeSuperCount(n)) === 0) {
    return fail("This is the only active Super Admin — promote another Super Admin first.", 409);
  }

  if ("name" in b) {
    const name = str(b.name, 120);
    if (name.length < 2) return fail("Name is required.", 422);
    await User.findByIdAndUpdate(n, { $set: { name, updated_at: now() } }).exec();
  }
  if ("role" in b) {
    const role = str(b.role);
    if (!ROLES.includes(role)) return fail("Invalid role.", 422);
    await User.findByIdAndUpdate(n, { $set: { role, updated_at: now() } }).exec();
    if (role !== row.role) await logActivity(g.user, "user.role_change", "user", n, `Role for ${row.name} changed ${row.role} → ${role}`, ip);
  }
  if ("active" in b) {
    if (!b.active && n === g.user.id) return fail("You cannot deactivate your own account.", 409);
    await User.findByIdAndUpdate(n, { $set: { active: b.active ? 1 : 0, updated_at: now() } }).exec();
    if (!b.active) await Session.deleteMany({ user_id: n }).exec();
    await logActivity(g.user, b.active ? "user.activate" : "user.deactivate", "user", n, `${b.active ? "Activated" : "Deactivated"} ${row.name}`, ip);
  }
  if ("password" in b && str(b.password)) {
    const pi = passwordIssues(str(b.password));
    if (pi) return fail(pi, 422);
    await User.findByIdAndUpdate(n, { $set: { password_hash: hashPassword(str(b.password)), updated_at: now() } }).exec();
    await Session.deleteMany({ user_id: n }).exec();
    await logActivity(g.user, "user.password_reset", "user", n, `Reset password for ${row.name}`, ip);
  }
  return ok({});
}

/** DELETE — permanent; blocked for self and the last active Super Admin.
 *  References follow the old SQLite FK rules: sessions/resets/reads cascade,
 *  assignments/replies are set to null. */
export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("users.manage");
  if (!("user" in g)) return g;
  const { id } = await params;
  const n = int(id);
  if (n === g.user.id) return fail("You cannot delete your own account.", 409);
  await connectDb();
  const row = await User.findById(n).select("name role active").exec();
  if (!row) return fail("User not found.", 404);
  if (row.role === "super_admin" && row.active && (await activeSuperCount(n)) === 0) {
    return fail("This is the only active Super Admin and cannot be removed.", 409);
  }
  await Session.deleteMany({ user_id: n }).exec();
  await PasswordReset.deleteMany({ user_id: n }).exec();
  await NotificationRead.deleteMany({ user_id: n }).exec();
  await Enquiry.updateMany({ assigned_to: n }, { $set: { assigned_to: null } }).exec();
  await Quote.updateMany({ assigned_to: n }, { $set: { assigned_to: null } }).exec();
  await Message.updateMany({ replied_by: n }, { $set: { replied_by: null } }).exec();
  await User.findByIdAndDelete(n).exec();
  const { ip } = await requestMeta();
  await logActivity(g.user, "user.delete", "user", n, `Deleted account ${row.name}`, ip);
  return ok({ deleted: true });
}
