import { NextResponse } from "next/server";
import { connectDb, now } from "@/lib/cms/db";
import { Quote, Enquiry, Message, Event, nextId } from "@/lib/cms/models";
import { ensureSeed } from "@/lib/cms/seed";
import { pushNotification } from "@/lib/cms/api";
import { rateLimit, requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Payload = Record<string, string | undefined>;

const str = (v: unknown, max = 4000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

async function addSubmittedEvent(entityType: string, entityId: number, detail: string) {
  try {
    await Event.create({ _id: await nextId("events"), entity_type: entityType, entity_id: entityId, user_id: null, user_name: null, type: "submitted", detail, created_at: now() });
  } catch (e) {
    console.error("[enquiry] event insert failed", e);
  }
}

export async function POST(req: Request) {
  try {
    await ensureSeed();
  } catch {
    /* seeding is best-effort */
  }

  const { ip } = await requestMeta();
  if (!rateLimit(`enquiry:${ip}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Too many submissions. Please try again in a few minutes." }, { status: 429 });
  }

  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const rawKind = str(body.kind, 20);
  const kind = rawKind === "quote" ? "quote" : rawKind === "enquiry" ? "enquiry" : "contact";
  const name = str(body.name, 160);
  const email = str(body.email, 320);
  const message = str(body.message, 4000);
  const product = str(body.product, 200);
  const category = str(body.category, 60);

  const errors: string[] = [];
  if (name.length < 2) errors.push("name");
  if (!looksLikeEmail(email)) errors.push("email");
  if (kind === "quote") {
    if (str(body.company, 200).length < 1) errors.push("company");
    if (!category) errors.push("category");
    if (product.length < 1) errors.push("product");
    if (str(body.quantity, 120).length < 1) errors.push("quantity");
    if (str(body.destination, 160).length < 1) errors.push("destination");
  } else if (kind === "enquiry") {
    if (str(body.productName, 200).length < 2) errors.push("product");
    if (message.length < 10) errors.push("message");
  } else {
    if (str(body.subject, 200).length < 1) errors.push("subject");
    if (message.length < 10) errors.push("message");
  }

  if (errors.length) {
    return NextResponse.json({ ok: false, error: `Please check: ${errors.join(", ")}.` }, { status: 422 });
  }

  /* Honeypot — bots fill hidden fields. Pretend success, store nothing. */
  if (str(body.website, 200)) {
    return NextResponse.json({ ok: true, delivered: true });
  }

  const record = {
    receivedAt: new Date().toISOString(),
    kind,
    ...Object.fromEntries(Object.entries(body).map(([k, v]) => [k, str(v, 4000)])),
  };

  await connectDb();
  const sourcePage = str(body.sourcePage, 300) || str(body.source, 300) || "";
  const year = new Date().getFullYear();

  try {
    if (kind === "quote") {
      const id = await nextId("quotes");
      const ref = `QT-${year}-${String(id).padStart(5, "0")}`;
      await Quote.create({
        _id: id,
        ref,
        name,
        company: str(body.company, 200),
        email,
        phone: str(body.phone, 60),
        country: str(body.country, 120),
        category,
        product,
        quantity: str(body.quantity, 120),
        destination: str(body.destination, 160),
        incoterms: str(body.incoterms, 120),
        documentation: str(body.documentation, 160),
        message,
        source_page: sourcePage,
        status: "new",
        created_at: now(),
        updated_at: now(),
      });
      await addSubmittedEvent("quote", id, `Quote request received from ${name}${str(body.company, 200) ? ` (${str(body.company, 200)})` : ""} for ${product}`);
      await pushNotification("quote", `New quote request · ${product}`, `${name}${str(body.company, 200) ? ` — ${str(body.company, 200)}` : ""} · ${str(body.quantity, 120)}`, `/admin/quotes/${id}`, ["super_admin", "admin", "sales_manager"]);
    } else if (kind === "enquiry") {
      const productName = str(body.productName, 200);
      const id = await nextId("enquiries");
      const ref = `ENQ-${year}-${String(id).padStart(5, "0")}`;
      await Enquiry.create({
        _id: id,
        ref,
        name,
        company: str(body.company, 200) || null,
        email,
        phone: str(body.phone, 60) || null,
        country: str(body.country, 120) || null,
        product_id: str(body.productId, 80) || null,
        product_name: productName,
        category: category || null,
        quantity: str(body.quantity, 120) || null,
        grade: str(body.grade, 120) || null,
        message,
        source_page: sourcePage,
        status: "new",
        created_at: now(),
        updated_at: now(),
      });
      await addSubmittedEvent("enquiry", id, `Product enquiry received from ${name}${str(body.company, 200) ? ` (${str(body.company, 200)})` : ""} about ${productName}`);
      await pushNotification("enquiry", `New product enquiry · ${productName}`, `${name}${str(body.company, 200) ? ` — ${str(body.company, 200)}` : ""}${str(body.quantity, 120) ? ` · ${str(body.quantity, 120)}` : ""}`, `/admin/enquiries/${id}`, ["super_admin", "admin", "sales_manager"]);
    } else {
      const id = await nextId("messages");
      const ref = `MSG-${year}-${String(id).padStart(5, "0")}`;
      await Message.create({
        _id: id,
        ref,
        name,
        email,
        phone: str(body.phone, 60),
        subject: str(body.subject, 200),
        message,
        source_page: sourcePage,
        created_at: now(),
        updated_at: now(),
      });
      await addSubmittedEvent("message", id, `Contact message received from ${name}: ${str(body.subject, 200)}`);
      await pushNotification("message", `New contact message · ${str(body.subject, 200)}`, `${name} <${email}>`, `/admin/messages/${id}`, ["super_admin", "admin", "sales_manager"]);
    }
  } catch (e) {
    console.error("[enquiry] db insert failed", e);
    return NextResponse.json({ ok: false, error: "We could not record your enquiry. Please try again or email us directly." }, { status: 500 });
  }

  /* Optional email/webhook forwarding */
  let delivered = false;
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      delivered = res.ok;
    } catch (err) {
      console.error("[enquiry] webhook failed", err);
    }
  }

  return NextResponse.json({ ok: true, delivered, stored: true });
}
