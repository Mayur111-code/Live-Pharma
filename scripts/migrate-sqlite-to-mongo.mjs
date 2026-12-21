#!/usr/bin/env node
/**
 * One-time migration: SQLite (data/live-pharma.db) → MongoDB (Mongoose-era collections).
 *
 * Usage:
 *   node scripts/migrate-sqlite-to-mongo.mjs [path-to-sqlite-db]
 *
 * - Target URI: MONGODB_URI env, default mongodb://localhost:27017/live-pharma
 * - Drops the target database first (must be named "live-pharma"), then imports
 *   every table preserving ids (numeric ids become _id; products keep their
 *   string id as _id; settings/site_content keep their key as _id;
 *   sessions/password_resets keep token_hash as _id).
 * - Seeds the autoincrement counters from MAX(id) so new records continue
 *   the original sequences without collisions.
 * - Verifies per-collection counts against the SQLite source and exits
 *   non-zero on any mismatch.
 *
 * Requires: mongoose, better-sqlite3 (devDependencies).
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import Database from "better-sqlite3";

const SQLITE_PATH = process.argv[2] || path.join(process.cwd(), "data", "live-pharma.db");
const URI = process.env.MONGODB_URI || "mongodb://localhost:27017/live-pharma";

// table -> collection, primary-key column to map onto _id, counter name (if autoincrement)
const TABLES = [
  { table: "users", collection: "users", pk: "id", counter: "users" },
  { table: "sessions", collection: "sessions", pk: "token_hash" },
  { table: "password_resets", collection: "password_resets", pk: "token_hash" },
  { table: "login_attempts", collection: "login_attempts", pk: "id", counter: "login_attempts" },
  { table: "categories", collection: "categories", pk: "id", counter: "categories" },
  { table: "products", collection: "products", pk: "id" },
  { table: "enquiries", collection: "enquiries", pk: "id", counter: "enquiries" },
  { table: "quotes", collection: "quotes", pk: "id", counter: "quotes" },
  { table: "messages", collection: "messages", pk: "id", counter: "messages" },
  { table: "notes", collection: "notes", pk: "id", counter: "notes" },
  { table: "events", collection: "events", pk: "id", counter: "events" },
  { table: "attachments", collection: "attachments", pk: "id", counter: "attachments" },
  { table: "follow_ups", collection: "follow_ups", pk: "id", counter: "follow_ups" },
  { table: "media", collection: "media", pk: "id", counter: "media" },
  { table: "site_content", collection: "site_content", pk: "key" },
  { table: "pages", collection: "pages", pk: "id", counter: "pages" },
  { table: "blog_posts", collection: "blog_posts", pk: "id", counter: "blog_posts" },
  { table: "nav_items", collection: "nav_items", pk: "id", counter: "nav_items" },
  { table: "settings", collection: "settings", pk: "key" },
  { table: "notifications", collection: "notifications", pk: "id", counter: "notifications" },
  { table: "notification_reads", collection: "notification_reads", pk: null },
  { table: "activity_logs", collection: "activity_logs", pk: "id", counter: "activity_logs" },
];

if (!fs.existsSync(SQLITE_PATH)) {
  console.error(`SQLite source not found: ${SQLITE_PATH}`);
  process.exit(1);
}

const sqlite = new Database(SQLITE_PATH, { readonly: true });
await mongoose.connect(URI);
const dbName = mongoose.connection.name;
if (dbName !== "live-pharma") {
  console.error(`Refusing to drop unexpected database "${dbName}" (expected "live-pharma"). Aborting.`);
  await mongoose.disconnect();
  process.exit(1);
}
console.log(`Target: ${URI} (db: ${dbName})`);
console.log(`Source: ${SQLITE_PATH}`);
await mongoose.connection.dropDatabase();
console.log("Target database dropped (fresh import).\n");

let failures = 0;
const summary = [];
for (const cfg of TABLES) {
  const rows = sqlite.prepare(`SELECT * FROM "${cfg.table}"`).all();
  const docs = rows.map((row) => {
    const doc = { ...row };
    if (cfg.pk) {
      doc._id = row[cfg.pk];
      delete doc[cfg.pk];
    }
    return doc;
  });
  const coll = mongoose.connection.collection(cfg.collection);
  for (let i = 0; i < docs.length; i += 500) {
    if (docs.length) await coll.insertMany(docs.slice(i, i + 500), { ordered: false });
  }
  const inserted = await coll.countDocuments();
  const ok = inserted === rows.length;
  if (!ok) failures++;
  summary.push({ table: cfg.table, collection: cfg.collection, source: rows.length, mongo: inserted, ok });

  if (cfg.counter) {
    const maxId = rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0);
    await mongoose.connection.collection("counters").updateOne(
      { _id: cfg.counter },
      { $set: { _id: cfg.counter, seq: maxId } },
      { upsert: true }
    );
  }
  console.log(`${ok ? "OK " : "FAIL"} ${cfg.table.padEnd(20)} → ${cfg.collection.padEnd(20)} ${rows.length} → ${inserted}`);
}

console.log("\n--- summary ---");
for (const s of summary) console.log(`${s.ok ? "✓" : "✗"} ${s.table}: SQLite ${s.source} = MongoDB ${s.mongo}`);

sqlite.close();
await mongoose.disconnect();
if (failures) {
  console.error(`\nMigration FAILED: ${failures} collection(s) with mismatched counts.`);
  process.exit(1);
}
console.log("\nMigration complete: all record counts verified.");
