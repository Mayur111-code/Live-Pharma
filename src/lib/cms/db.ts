import "server-only";
import mongoose from "mongoose";
import path from "node:path";

/* ------------------------------------------------------------------ */
/*  MongoDB connection (Mongoose).                                     */
/*  The connection string comes from the backend environment:          */
/*    MONGODB_URI=mongodb://localhost:27017/live-pharma                */
/*  For deployment, replace it with the MongoDB Atlas cluster URI —    */
/*  this file is the only place the URI is read.                       */
/* ------------------------------------------------------------------ */

declare global {
  // eslint-disable-next-line no-var
  var __lpMongo: Promise<typeof mongoose> | undefined;
}

export function mongoUri(): string {
  return process.env.MONGODB_URI || "mongodb://localhost:27017/live-pharma";
}

/** Cached Mongoose connection (survives HMR / serverless warm starts). */
export async function connectDb() {
  if (!globalThis.__lpMongo) {
    globalThis.__lpMongo = mongoose.connect(mongoUri()).catch((e) => {
      globalThis.__lpMongo = undefined;
      throw e;
    });
  }
  return globalThis.__lpMongo;
}

/* Legacy local-media folder (pre-ImageKit files only; new uploads always
   go to ImageKit). Kept so old local files can still be served/deleted. */
export function mediaDir() {
  return process.env.MEDIA_DIR || path.join(process.cwd(), "data", "media");
}

/* ---------- small helpers (unchanged from the SQLite era) ---------- */
export const now = () => new Date().toISOString();

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const J = (v: unknown) => JSON.stringify(v ?? null);

/** Random reference like "ENQ-2026-00042" */
export function makeRef(prefix: string, id: number) {
  return `${prefix}-${new Date().getFullYear()}-${String(id).padStart(5, "0")}`;
}

/** Escape user input for use inside a RegExp (replaces SQL LIKE '%x%'). */
export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function containsRegex(s: string): RegExp {
  return new RegExp(escapeRegex(s), "i");
}
