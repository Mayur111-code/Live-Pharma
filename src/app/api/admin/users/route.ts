import { guard, ok, fail, readJson, sameOrigin, str, logActivity } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { User, ActivityLog, nextId } from "@/lib/cms/models";
import { hashPassword, passwordIssues, requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROLES = ["super_admin", "admin", "content_manager", "sales_manager"];

export async function GET() {
  const g = await guard("users.view");
  if (!("user" in g)) return g;
  await connectDb();
  const docs = await User.find({}).select("name email role active last_login_at created_at").sort({ _id: 1 }).exec();
  const actionCounts = await ActivityLog.aggregate([{ $group: { _id: "$user_id", c: { $sum: 1 } } }]);
  const countMap = new Map(actionCounts.map((a: any) => [a._id, a.c]));
  const activeSupers = await User.countDocuments({ role: "super_admin", active: 1 });
  return ok({
    users: docs.map((doc) => ({ ...doc.toObject(), active: !!doc.active, actions: countMap.get(Number(doc._id)) ?? 0 })),
    activeSupers,
    canManage: g.user.role === "super_admin",
  });
}

export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("users.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const name = str(b.name, 120);
  const email = str(b.email, 200).toLowerCase();
  const role = str(b.role);
  const password = str(b.password, 200);
  if (name.length < 2) return fail("Name is required.", 422);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Enter a valid email address.", 422);
  if (!ROLES.includes(role)) return fail("Choose a valid role.", 422);
  const pi = passwordIssues(password);
  if (pi) return fail(pi, 422);
  await connectDb();
  if (await User.findOne({ email }).select("_id").exec()) return fail("A user with this email already exists.", 409);
  const created = await User.create({
    _id: await nextId("users"),
    name,
    email,
    password_hash: hashPassword(password),
    role,
    active: b.active === false ? 0 : 1,
    created_at: now(),
    updated_at: now(),
  });
  const { ip } = await requestMeta();
  await logActivity(g.user, "user.create", "user", Number(created._id), `Created ${role} account for ${name} <${email}>`, ip);
  return ok({ id: Number(created._id) }, 201);
}
