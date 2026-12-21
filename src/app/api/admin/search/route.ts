import { guard, ok, str } from "@/lib/cms/api";
import { connectDb, containsRegex } from "@/lib/cms/db";
import { Product, Enquiry, Quote, Message, BlogPost, Page } from "@/lib/cms/models";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Global admin search: products, enquiries, quotes, messages, articles, pages. */
export async function GET(req: Request) {
  const g = await guard();
  if (!("user" in g)) return g;
  const q = str(new URL(req.url).searchParams.get("q"), 80).toLowerCase();
  if (q.length < 2) return ok({ results: [] });
  await connectDb();
  const rx = containsRegex(q);
  const results: { type: string; label: string; sub: string; href: string }[] = [];
  const role = g.user.role;

  if (["super_admin", "admin", "content_manager"].includes(role)) {
    const products = await Product.find({ $or: [{ name: rx }, { _id: rx }] }).select("name category").limit(6).exec();
    for (const r of products) {
      results.push({ type: "Product", label: r.name as string, sub: `${r.category} · ${r._id}`, href: `/admin/products/${r._id}` });
    }
  }
  if (["super_admin", "admin", "sales_manager"].includes(role)) {
    const enquiries = await Enquiry.find({ $or: [{ name: rx }, { ref: rx }, { product_name: rx }] }).select("ref name product_name").limit(5).exec();
    for (const r of enquiries) {
      results.push({ type: "Enquiry", label: `${r.ref} — ${r.name}`, sub: (r.product_name as string) || "General enquiry", href: `/admin/enquiries/${r._id}` });
    }
    const quotes = await Quote.find({ $or: [{ name: rx }, { ref: rx }, { product: rx }] }).select("ref name product").limit(5).exec();
    for (const r of quotes) {
      results.push({ type: "Quote request", label: `${r.ref} — ${r.name}`, sub: (r.product as string) || "Quote request", href: `/admin/quotes/${r._id}` });
    }
    const messages = await Message.find({ $or: [{ name: rx }, { ref: rx }, { subject: rx }] }).select("ref name subject").limit(4).exec();
    for (const r of messages) {
      results.push({ type: "Message", label: `${r.ref} — ${r.name}`, sub: (r.subject as string) || "Contact message", href: `/admin/messages?id=${r._id}` });
    }
  }
  if (["super_admin", "admin", "content_manager"].includes(role)) {
    const posts = await BlogPost.find({ $or: [{ title: rx }, { slug: rx }] }).select("title slug status").limit(5).exec();
    for (const r of posts) {
      results.push({ type: "Article", label: r.title as string, sub: `${r.status} · /resources/${r.slug}`, href: `/admin/blog/${r._id}` });
    }
    const pages = await Page.find({ $or: [{ title: rx }, { slug: rx }] }).select("title slug").limit(4).exec();
    for (const r of pages) {
      results.push({ type: "Page", label: r.title as string, sub: `/p/${r.slug}`, href: `/admin/pages/${r._id}` });
    }
  }
  return ok({ results: results.slice(0, 24) });
}
