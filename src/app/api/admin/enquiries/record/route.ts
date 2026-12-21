import { guard, ok, fail, readJson, sameOrigin, str, logActivity, addEvent, pushNotification } from "@/lib/cms/api";
import { connectDb, now } from "@/lib/cms/db";
import { Enquiry, nextId } from "@/lib/cms/models";
import { requestMeta } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Staff-logged enquiry (phone/email). Creates a genuine enquiry record with source "Logged manually by staff". */
export async function POST(req: Request) {
  if (!(await sameOrigin(req))) return fail("Invalid origin.", 403);
  const g = await guard("enquiries.manage");
  if (!("user" in g)) return g;
  const b = await readJson<Record<string, unknown>>(req);
  if (!b) return fail("Invalid body.", 400);
  const name = str(b.name, 160);
  const email = str(b.email, 200).toLowerCase();
  if (name.length < 2) return fail("Customer name is required.", 422);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("A valid email is required.", 422);

  await connectDb();
  const year = new Date().getFullYear();
  const prefix = `ENQ-${year}-`;
  const lastDoc = await Enquiry.findOne({ ref: { $regex: `^${prefix}` } }).sort({ _id: -1 }).select("ref").exec();
  const last = lastDoc?.ref as string | undefined;
  const nextNum = last ? parseInt(last.split("-").pop() || "0", 10) + 1 : 1;
  const ref = `${prefix}${String(nextNum).padStart(5, "0")}`;

  const created = await Enquiry.create({
    _id: await nextId("enquiries"),
    ref,
    name,
    company: str(b.company, 200) || null,
    email,
    phone: str(b.phone, 60) || null,
    country: str(b.country, 100) || null,
    product_id: null,
    product_name: str(b.product_name, 200) || null,
    category: str(b.category, 100) || null,
    quantity: str(b.quantity, 100) || null,
    grade: str(b.grade, 100) || null,
    message: str(b.message, 4000) || null,
    source_page: "Logged manually by staff",
    status: "new",
    assigned_to: g.user.id,
    created_at: now(),
    updated_at: now(),
  });
  const id = Number(created._id);
  await addEvent("enquiry", id, "created", `Enquiry logged manually by ${g.user.name}`, g.user);
  const { ip } = await requestMeta();
  await logActivity(g.user, "enquiry.create", "enquiry", id, `Logged enquiry ${ref} for ${name}`, ip);
  await pushNotification("enquiry", `Enquiry ${ref} logged`, `${name}${b.company ? " · " + str(b.company, 200) : ""} — logged by ${g.user.name}`, `/admin/enquiries/${id}`, ["super_admin", "admin", "sales_manager"]);
  return ok({ id, ref }, 201);
}
