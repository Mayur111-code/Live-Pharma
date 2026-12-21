import "server-only";
import mongoose, { Schema } from "mongoose";

/* ------------------------------------------------------------------ */
/*  Mongoose models — one per former SQLite table.                     */
/*                                                                     */
/*  ID strategy: numeric autoincrement tables keep their SQLite ids   */
/*  as a numeric `_id`; products use their string id as `_id`. A      */
/*  virtual `id` plus a toJSON transform expose `_id` as `id`, so API */
/*  JSON is byte-for-byte the same shape the SQLite era produced.     */
/*  JSON-text columns (descriptors, gallery, blocks_draft, …) stay    */
/*  JSON strings exactly as stored in SQLite — the application code   */
/*  that parses them is unchanged. No binary/document content is      */
/*  stored here: images/PDFs live on ImageKit (see storage.ts).       */
/* ------------------------------------------------------------------ */

type Def = Record<string, unknown>;

function entitySchema(fields: Def): Schema {
  const s = new Schema(fields, { id: false, versionKey: false });
  s.virtual("id").get(function (this: { _id: unknown }) {
    return this._id;
  });
  const t = (_doc: unknown, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  };
  s.set("toJSON", { transform: t });
  s.set("toObject", { transform: t });
  return s;
}

function keySchema(fields: Def): Schema {
  // Keyed by a string _id (settings key / content key / session token hash).
  return new Schema(fields, { id: false, versionKey: false });
}

function model<T = any>(name: string, schema: Schema, collection: string) {
  return (mongoose.models[name] as mongoose.Model<T> | undefined) || mongoose.model<T>(name, schema, collection);
}

/* ------------------------------- users ------------------------------- */
export const User = model(
  "User",
  entitySchema({
    _id: Number,
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password_hash: { type: String, required: true },
    role: { type: String, required: true, enum: ["super_admin", "admin", "content_manager", "sales_manager"] },
    active: { type: Number, default: 1 },
    last_login_at: { type: String, default: null },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  }),
  "users"
);

export const Session = model(
  "Session",
  keySchema({
    _id: { type: String, required: true }, // sha256(token)
    user_id: { type: Number, required: true, index: true },
    expires_at: { type: String, required: true, index: true },
    ip: { type: String, default: null },
    user_agent: { type: String, default: null },
    created_at: { type: String, required: true },
  }),
  "sessions"
);

export const PasswordReset = model(
  "PasswordReset",
  keySchema({
    _id: { type: String, required: true }, // sha256(token)
    user_id: { type: Number, required: true },
    expires_at: { type: String, required: true },
    used_at: { type: String, default: null },
    created_at: { type: String, required: true },
  }),
  "password_resets"
);

export const LoginAttempt = model(
  "LoginAttempt",
  entitySchema({
    _id: Number,
    email: { type: String, default: null, index: true },
    ip: { type: String, default: null, index: true },
    success: { type: Number, default: 0 },
    created_at: { type: String, required: true, index: true },
  }),
  "login_attempts"
);

/* ----------------------------- catalogue ----------------------------- */
export const Category = model(
  "Category",
  entitySchema({
    _id: Number,
    slug: { type: String, required: true, unique: true },
    sort: { type: Number, default: 0 },
    idx: { type: String, default: "" },
    code: { type: String, default: "" },
    name: { type: String, required: true },
    display: { type: String, required: true },
    tagline: { type: String, default: "" },
    summary: { type: String, default: "" },
    description: { type: String, default: "[]" },
    image: { type: String, default: "" },
    image_alt: { type: String, default: "" },
    examples: { type: String, default: "[]" },
    families: { type: String, default: "[]" },
    notes: { type: String, default: "[]" },
    active: { type: Number, default: 1 },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  }),
  "categories"
);

const productSchema = entitySchema({
  _id: { type: String, required: true },
  name: { type: String, required: true, index: true },
  code: { type: String, default: null },
  category: { type: String, required: true, index: true },
  family: { type: String, default: "" },
  meta: { type: String, default: null },
  descriptors: { type: String, default: "[]" },
  summary: { type: String, default: null },
  body: { type: String, default: null },
  grade: { type: String, default: null },
  applications: { type: String, default: "[]" },
  documents: { type: String, default: "[]" },
  image: { type: String, default: null },
  image_alt: { type: String, default: null },
  gallery: { type: String, default: "[]" },
  related: { type: String, default: "[]" },
  seo_title: { type: String, default: null },
  seo_description: { type: String, default: null },
  canonical: { type: String, default: null },
  status: { type: String, default: "published", enum: ["draft", "published", "archived"], index: true },
  featured: { type: Number, default: 0 },
  sort: { type: Number, default: 0 },
  created_at: { type: String, required: true },
  updated_at: { type: String, required: true },
  published_at: { type: String, default: null },
});
export const Product = model("Product", productSchema, "products");

/* --------------------------- sales pipeline -------------------------- */
const CASE_STATUS = ["new", "contacted", "under_review", "quotation_sent", "negotiation", "converted", "closed", "rejected"];
const caseFields: Def = {
  name: { type: String, required: true },
  company: { type: String, default: null },
  email: { type: String, required: true },
  phone: { type: String, default: null },
  country: { type: String, default: null },
  status: { type: String, default: "new", enum: CASE_STATUS, index: true },
  assigned_to: { type: Number, default: null },
  follow_up_date: { type: String, default: null },
  archived: { type: Number, default: 0 },
  created_at: { type: String, required: true, index: true },
  updated_at: { type: String, required: true },
};

export const Enquiry = model(
  "Enquiry",
  entitySchema({
    _id: Number,
    ref: { type: String, required: true, unique: true },
    ...caseFields,
    product_id: { type: String, default: null },
    product_name: { type: String, default: null },
    category: { type: String, default: null, index: true },
    quantity: { type: String, default: null },
    grade: { type: String, default: null },
    message: { type: String, default: null },
    source_page: { type: String, default: null },
  }),
  "enquiries"
);

export const Quote = model(
  "Quote",
  entitySchema({
    _id: Number,
    ref: { type: String, required: true, unique: true },
    ...caseFields,
    category: { type: String, default: null },
    product: { type: String, default: null },
    quantity: { type: String, default: null },
    destination: { type: String, default: null },
    incoterms: { type: String, default: null },
    documentation: { type: String, default: null },
    message: { type: String, default: null },
    source_page: { type: String, default: null },
    quote_ref: { type: String, default: null },
    quote_amount: { type: Number, default: null },
    quote_currency: { type: String, default: "USD" },
    quote_date: { type: String, default: null },
    quotation_sent_at: { type: String, default: null },
    converted_at: { type: String, default: null },
  }),
  "quotes"
);

export const Message = model(
  "Message",
  entitySchema({
    _id: Number,
    ref: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: null },
    subject: { type: String, default: null },
    message: { type: String, required: true },
    source_page: { type: String, default: null },
    read_at: { type: String, default: null, index: true },
    replied_at: { type: String, default: null },
    replied_by: { type: Number, default: null },
    reply_body: { type: String, default: null },
    archived: { type: Number, default: 0 },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  }),
  "messages"
);

/* --------------------- case workspace satellites --------------------- */
function entityRefSchema(extra: Def): Schema {
  return entitySchema({
    _id: Number,
    entity_type: { type: String, required: true },
    entity_id: { type: Number, required: true },
    ...extra,
  });
}

export const Note = model(
  "Note",
  entityRefSchema({
    user_id: { type: Number, default: null },
    user_name: { type: String, default: null },
    body: { type: String, required: true },
    created_at: { type: String, required: true },
  }),
  "notes"
);
Note.schema.index({ entity_type: 1, entity_id: 1 });

export const Event = model(
  "Event",
  entityRefSchema({
    user_id: { type: Number, default: null },
    user_name: { type: String, default: null },
    type: { type: String, required: true },
    detail: { type: String, default: null },
    created_at: { type: String, required: true },
  }),
  "events"
);
Event.schema.index({ entity_type: 1, entity_id: 1 });

export const Attachment = model(
  "Attachment",
  entityRefSchema({
    filename: { type: String, required: true },
    stored_name: { type: String, required: true }, // ImageKit URL (or legacy local path)
    mime: { type: String, default: null },
    size: { type: Number, default: null },
    uploaded_at: { type: String, required: true },
  }),
  "attachments"
);
Attachment.schema.index({ entity_type: 1, entity_id: 1 });

export const FollowUp = model(
  "FollowUp",
  entityRefSchema({
    title: { type: String, default: null },
    due_date: { type: String, required: true, index: true },
    note: { type: String, default: null },
    completed: { type: Number, default: 0 },
    created_by: { type: Number, default: null },
    created_at: { type: String, required: true },
  }),
  "follow_ups"
);
FollowUp.schema.index({ entity_type: 1, entity_id: 1 });

/* ------------------------------- media ------------------------------- */
export const Media = model(
  "Media",
  entitySchema({
    _id: Number,
    name: { type: String, required: true },
    original_name: { type: String, default: null },
    url: { type: String, required: true }, // ImageKit URL (or legacy local /media/…)
    provider: { type: String, default: "local" },
    file_id: { type: String, default: null }, // ImageKit fileId
    mime: { type: String, default: null },
    size: { type: Number, default: null },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    alt: { type: String, default: null },
    title: { type: String, default: null },
    created_by: { type: Number, default: null },
    created_at: { type: String, required: true },
  }),
  "media"
);

/* ------------------------- content & settings ------------------------ */
const kvFields: Def = {
  _id: { type: String, required: true },
  value: { type: String, required: true },
  updated_at: { type: String, required: true },
};
export const SiteContent = model("SiteContent", keySchema(kvFields), "site_content");
export const Setting = model("Setting", keySchema(kvFields), "settings");

/* ------------------------------- pages ------------------------------- */
export const Page = model(
  "Page",
  entitySchema({
    _id: Number,
    slug: { type: String, required: true, unique: true },
    path: { type: String, default: null },
    title: { type: String, required: true },
    kind: { type: String, default: "custom" },
    blocks_draft: { type: String, default: "[]" },
    blocks_published: { type: String, default: "[]" },
    has_draft: { type: Number, default: 0 },
    status: { type: String, default: "draft", enum: ["draft", "published"] },
    meta_title: { type: String, default: null },
    meta_description: { type: String, default: null },
    canonical: { type: String, default: null },
    og_title: { type: String, default: null },
    og_description: { type: String, default: null },
    og_image: { type: String, default: null },
    noindex: { type: Number, default: 0 },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
    published_at: { type: String, default: null },
  }),
  "pages"
);

export const BlogPost = model(
  "BlogPost",
  entitySchema({
    _id: Number,
    slug: { type: String, unique: true, sparse: true, default: null },
    title: { type: String, required: true },
    excerpt: { type: String, default: null },
    category: { type: String, default: "Buyer's Guide" },
    tags: { type: String, default: "[]" },
    author: { type: String, default: "LIVE PHARMA Desk" },
    cover_image: { type: String, default: null },
    cover_alt: { type: String, default: null },
    intro: { type: String, default: null },
    sections: { type: String, default: "[]" },
    takeaway: { type: String, default: null },
    read_time: { type: String, default: null },
    status: { type: String, default: "draft", enum: ["draft", "published", "scheduled"] },
    published_at: { type: String, default: null },
    scheduled_for: { type: String, default: null },
    meta_title: { type: String, default: null },
    meta_description: { type: String, default: null },
    og_image: { type: String, default: null },
    created_at: { type: String, required: true },
    updated_at: { type: String, required: true },
  }),
  "blog_posts"
);

const navSchema = entitySchema({
  _id: Number,
  location: { type: String, required: true },
  label: { type: String, required: true },
  href: { type: String, default: "#" },
  note: { type: String, default: null },
  heading: { type: String, default: null },
  mega: { type: String, default: "" },
  sort: { type: Number, default: 0 },
  visible: { type: Number, default: 1 },
});
navSchema.index({ location: 1, sort: 1 });
export const NavItem = model("NavItem", navSchema, "nav_items");

/* --------------------------- notifications --------------------------- */
export const Notification = model(
  "Notification",
  entitySchema({
    _id: Number,
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, default: null },
    link: { type: String, default: null },
    roles: { type: String, default: "[]" },
    user_id: { type: Number, default: null },
    created_at: { type: String, required: true },
  }),
  "notifications"
);

const notifReadSchema = new Schema(
  {
    notification_id: { type: Number, required: true },
    user_id: { type: Number, required: true },
    read_at: { type: String, required: true },
  },
  { id: false, versionKey: false }
);
notifReadSchema.index({ notification_id: 1, user_id: 1 }, { unique: true });
export const NotificationRead = model("NotificationRead", notifReadSchema, "notification_reads");

/* ---------------------------- activity logs -------------------------- */
const activitySchema = entitySchema({
  _id: Number,
  user_id: { type: Number, default: null },
  user_name: { type: String, default: null },
  action: { type: String, required: true },
  entity_type: { type: String, default: null, index: true },
  entity_id: { type: String, default: null },
  summary: { type: String, default: null },
  ip: { type: String, default: null },
  created_at: { type: String, required: true, index: true },
});
activitySchema.index({ entity_type: 1, entity_id: 1 });
export const ActivityLog = model("ActivityLog", activitySchema, "activity_logs");

/* ---------------------- autoincrement counters ----------------------- */
export const Counter = model(
  "Counter",
  new Schema({ _id: { type: String, required: true }, seq: { type: Number, default: 0 } }, { versionKey: false }),
  "counters"
);

/** Next autoincrement id for a collection (atomic $inc, MongoDB-safe). */
export async function nextId(name: string): Promise<number> {
  const doc = await Counter.findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { upsert: true, new: true }).exec();
  return Number(doc?.seq ?? 1);
}
