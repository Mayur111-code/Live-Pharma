import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser, can, type Permission, type SessionUser } from "./auth";
import { connectDb, now } from "./db";
import { ActivityLog, Notification, Event, nextId } from "./models";
import { headers } from "next/headers";

export const ok = (data: Record<string, unknown> = {}, status = 200) => NextResponse.json({ ok: true, ...data }, { status });
export const fail = (error: string, status = 400, extra: Record<string, unknown> = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

export function isResponse(x: unknown): x is NextResponse {
  return x instanceof NextResponse;
}

/** Auth + RBAC guard for every admin API route. */
export async function guard(perm?: Permission): Promise<{ user: SessionUser } | NextResponse> {
  const user = await getCurrentUser();
  if (!user) return fail("Not signed in.", 401);
  if (perm && !can(user.role, perm)) return fail("Your role does not have permission for this action.", 403);
  return { user };
}

/** Reject cross-origin state-changing requests (CSRF defence-in-depth on top of SameSite cookies). */
export async function sameOrigin(req: Request): Promise<boolean> {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients / same-origin fetches without Origin
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    const o = new URL(origin);
    return o.host === host;
  } catch {
    return false;
  }
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export function clientIp(h: Headers): string {
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

export async function logActivity(
  user: { id?: number; name?: string } | null,
  action: string,
  entityType: string | null,
  entityId: string | number | null,
  summary: string,
  ip = ""
) {
  try {
    await connectDb();
    await ActivityLog.create({
      _id: await nextId("activity_logs"),
      user_id: user?.id ?? null,
      user_name: user?.name ?? "system",
      action,
      entity_type: entityType,
      entity_id: entityId != null ? String(entityId) : null,
      summary: summary.slice(0, 500),
      ip,
      created_at: now(),
    });
  } catch (e) {
    console.error("[cms] activity log failed", e);
  }
}

export function str(v: unknown, max = 5000): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function int(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function slugifyExtra(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

export function csvResponse(header: string[], rows: unknown[][], filename: string): NextResponse {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = [header.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\r\n");
  return new NextResponse("\uFEFF" + body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export function parseList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (typeof v === "string") return v.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
  return [];
}

/* ------------------------- notifications ------------------------- */
export async function pushNotification(type: string, title: string, body: string, link: string, roles: string[], userId?: number) {
  try {
    await connectDb();
    await Notification.create({
      _id: await nextId("notifications"),
      type,
      title: title.slice(0, 200),
      body: body.slice(0, 400),
      link,
      roles: JSON.stringify(roles),
      user_id: userId ?? null,
      created_at: now(),
    });
  } catch (e) {
    console.error("[cms] notify failed", e);
  }
}

/* ------------------------- events ------------------------- */
export async function addEvent(entityType: string, entityId: number | string, type: string, detail: string, user?: { id?: number; name?: string } | null) {
  try {
    await connectDb();
    await Event.create({
      _id: await nextId("events"),
      entity_type: entityType,
      entity_id: Number(entityId),
      user_id: user?.id ?? null,
      user_name: user?.name ?? null,
      type,
      detail: detail.slice(0, 600),
      created_at: now(),
    });
  } catch (e) {
    console.error("[cms] event failed", e);
  }
}
