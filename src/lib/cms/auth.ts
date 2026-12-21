import "server-only";
import { cookies, headers } from "next/headers";
import crypto from "node:crypto";
import { connectDb, now } from "./db";
import { User, Session, LoginAttempt, nextId } from "./models";

export const SESSION_COOKIE = "lp_admin_session";
export const SESSION_TTL_HOURS = 12;

export type Role = "super_admin" | "admin" | "content_manager" | "sales_manager";

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  content_manager: "Content Manager",
  sales_manager: "Sales Manager",
};

/* ------------------------------------------------------------------ */
/*  Permissions (enforced server-side; UI only reflects them)          */
/* ------------------------------------------------------------------ */
export const PERMISSIONS = {
  "dashboard.view": ["super_admin", "admin", "content_manager", "sales_manager"],
  "products.view": ["super_admin", "admin", "content_manager"],
  "products.manage": ["super_admin", "admin"],
  "categories.manage": ["super_admin", "admin"],
  "enquiries.view": ["super_admin", "admin", "sales_manager"],
  "enquiries.manage": ["super_admin", "admin", "sales_manager"],
  "quotes.view": ["super_admin", "admin", "sales_manager"],
  "quotes.manage": ["super_admin", "admin", "sales_manager"],
  "messages.view": ["super_admin", "admin", "sales_manager"],
  "messages.manage": ["super_admin", "admin", "sales_manager"],
  "content.view": ["super_admin", "admin", "content_manager"],
  "content.manage": ["super_admin", "admin", "content_manager"],
  "media.view": ["super_admin", "admin", "content_manager"],
  "media.manage": ["super_admin", "admin", "content_manager"],
  "blog.view": ["super_admin", "admin", "content_manager"],
  "blog.manage": ["super_admin", "admin", "content_manager"],
  "pages.view": ["super_admin", "admin", "content_manager"],
  "pages.manage": ["super_admin", "admin", "content_manager"],
  "nav.view": ["super_admin", "admin", "content_manager"],
  "nav.manage": ["super_admin", "admin", "content_manager"],
  "seo.view": ["super_admin", "admin", "content_manager"],
  "seo.manage": ["super_admin", "admin", "content_manager"],
  "settings.view": ["super_admin", "admin"],
  "settings.manage": ["super_admin", "admin"],
  "users.view": ["super_admin"],
  "users.manage": ["super_admin"],
  "logs.view": ["super_admin", "admin"],
  "exports.run": ["super_admin", "admin", "sales_manager"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: string, perm: Permission): boolean {
  return (PERMISSIONS[perm] as readonly string[]).includes(role);
}

export function permissionsFor(role: Role): Permission[] {
  return (Object.keys(PERMISSIONS) as Permission[]).filter((p) => can(role, p));
}

/* ------------------------------------------------------------------ */
/*  Passwords — scrypt via node:crypto (no native deps)                */
/* ------------------------------------------------------------------ */
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTS).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [algo, salt, hash] = stored.split("$");
    if (algo !== "scrypt" || !salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTS);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}

export function passwordIssues(password: string): string | null {
  if (password.length < 10) return "Password must be at least 10 characters.";
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) return "Password needs upper case, lower case and a number.";
  return null;
}

/* ------------------------------------------------------------------ */
/*  Sessions (MongoDB)                                                 */
/* ------------------------------------------------------------------ */
const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: number;
  last_login_at: string | null;
};

export async function requestMeta() {
  try {
    const h = await headers();
    return {
      ip: (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown",
      ua: (h.get("user-agent") || "").slice(0, 250),
    };
  } catch {
    return { ip: "unknown", ua: "" };
  }
}

export async function createSession(userId: number, ip = "unknown", ua = "") {
  await connectDb();
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000);
  await Session.create({
    _id: sha256(token),
    user_id: userId,
    expires_at: expires.toISOString(),
    ip,
    user_agent: ua,
    created_at: now(),
  });
  return { token, expires };
}

export async function destroySessionByToken(token: string | undefined | null) {
  if (!token) return;
  await connectDb();
  await Session.deleteOne({ _id: sha256(token) });
}

export async function getUserBySessionToken(token: string | undefined | null): Promise<SessionUser | null> {
  if (!token) return null;
  await connectDb();
  const hash = sha256(token);
  const session = await Session.findById(hash).exec();
  if (!session) return null;
  if (new Date(session.expires_at as string).getTime() < Date.now()) {
    await Session.deleteOne({ _id: hash });
    return null;
  }
  const user = await User.findById(session.user_id).exec();
  if (!user || !user.active) return null;
  return {
    id: Number(user._id),
    name: user.name as string,
    email: user.email as string,
    role: user.role as Role,
    active: user.active as number,
    last_login_at: (user.last_login_at as string | null) ?? null,
  };
}

/** Current admin user from the request cookie (server components + route handlers). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return getUserBySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(token: string, expires: Date) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1",
    path: "/",
    expires,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function getSessionToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

/* ------------------------------------------------------------------ */
/*  Rate limiting (login)                                              */
/* ------------------------------------------------------------------ */
export async function loginRateLimited(email: string, ip: string): Promise<{ limited: boolean; retryAfterMin?: number }> {
  await connectDb();
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const [byIp, byEmail] = await Promise.all([
    LoginAttempt.countDocuments({ ip, success: 0, created_at: { $gt: since } }),
    LoginAttempt.countDocuments({ email: email.toLowerCase(), success: 0, created_at: { $gt: since } }),
  ]);
  if (byIp >= 20 || byEmail >= 8) return { limited: true, retryAfterMin: 15 };
  return { limited: false };
}

export async function recordLoginAttempt(email: string, ip: string, success: boolean) {
  await connectDb();
  await LoginAttempt.create({
    _id: await nextId("login_attempts"),
    email: email.toLowerCase(),
    ip,
    success: success ? 1 : 0,
    created_at: now(),
  });
}

/* ------------------------------------------------------------------ */
/*  Generic in-memory rate limiter (API abuse guard)                   */
/* ------------------------------------------------------------------ */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const t = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < t) {
    buckets.set(key, { count: 1, reset: t + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.reset < t) buckets.delete(k);
    }
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

/* ------------------------------------------------------------------ */
/*  First-run setup gate                                               */
/* ------------------------------------------------------------------ */
export async function userCount(): Promise<number> {
  try {
    await connectDb();
    return await User.countDocuments();
  } catch {
    return 0;
  }
}
