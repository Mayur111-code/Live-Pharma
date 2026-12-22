import "server-only";
import { connectDb, now, J } from "./db";
import { hashPassword } from "./auth";
import { Category, Product, NavItem, BlogPost, SiteContent, Setting, User, Counter, nextId } from "./models";
import * as HomeDefaults from "./defaults-home";
import * as PageDefaults from "./defaults-pages";
import { categories as staticCategories, products as staticProducts } from "@/lib/data/products";
import { primaryNav, productMegaMenu, footerNav, legalNav } from "@/lib/data/site";

/* ------------------------------------------------------------------ */
/*  Idempotent seeding: writes defaults only for keys that are absent, */
/*  so admin edits are never overwritten by a restart.                 */
/* ------------------------------------------------------------------ */

async function setIfAbsent(model: typeof SiteContent | typeof Setting, key: string, value: unknown) {
  const existing = await model.findById(key).select("_id").exec();
  if (!existing) {
    await model.create({ _id: key, value: J(value), updated_at: now() });
  }
}

export async function seedContentDefaults() {
  const content: Record<string, unknown> = {
    homeHero: HomeDefaults.homeHero,
    homeIntroduction: HomeDefaults.homeIntroduction,
    homeExpertise: HomeDefaults.homeExpertise,
    homeUniverse: HomeDefaults.homeUniverse,
    homeCapabilities: HomeDefaults.homeCapabilities,
    homeQuality: HomeDefaults.homeQuality,
    homeGlobal: HomeDefaults.homeGlobal,
    homeFinalCta: HomeDefaults.homeFinalCta,
    homeSections: HomeDefaults.HOME_SECTIONS_DEFAULT,
    aboutContent: PageDefaults.aboutContent,
    servicesContent: PageDefaults.servicesContent,
    industriesContent: PageDefaults.industriesContent,
    qualityPageContent: PageDefaults.qualityPageContent,
    globalPageContent: PageDefaults.globalPageContent,
    resourcesPageContent: PageDefaults.resourcesPageContent,
    contactPageContent: PageDefaults.contactPageContent,
    quotePageContent: PageDefaults.quotePageContent,
    productsPageContent: PageDefaults.productsPageContent,
  };
  for (const [k, v] of Object.entries(content)) await setIfAbsent(SiteContent, k, v);

  await setIfAbsent(Setting, "site", HomeDefaults.SITE_DEFAULT);
  await setIfAbsent(Setting, "contact", HomeDefaults.CONTACT_DEFAULT);
  await setIfAbsent(Setting, "social", HomeDefaults.SOCIAL_DEFAULT);
  await setIfAbsent(Setting, "seo", HomeDefaults.SEO_DEFAULT);
  await setIfAbsent(Setting, "header", HomeDefaults.HEADER_DEFAULT);
  await setIfAbsent(Setting, "footer", HomeDefaults.FOOTER_DEFAULT);
  await setIfAbsent(Setting, "maintenance", HomeDefaults.MAINTENANCE_DEFAULT);
}

export async function seedCategoriesAndProducts() {
  const existingCats = await Category.countDocuments();
  if (existingCats === 0) {
    for (const c of staticCategories) {
      const i = staticCategories.indexOf(c);
      await Category.create({
        _id: await nextId("categories"),
        slug: c.slug,
        sort: (i + 1) * 10,
        idx: c.index,
        code: c.code,
        name: c.name,
        display: c.display,
        tagline: c.tagline,
        summary: c.summary,
        description: J(c.description),
        image: c.image,
        image_alt: c.imageAlt,
        examples: J(c.examples),
        families: J(c.families),
        notes: J(c.notes),
        active: 1,
        created_at: now(),
        updated_at: now(),
      });
    }
  }

  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    for (let i = 0; i < staticProducts.length; i++) {
      const p = staticProducts[i];
      // INSERT OR IGNORE semantics: never duplicate an existing product id.
      await Product.updateOne(
        { _id: p.id },
        {
          $setOnInsert: {
            _id: p.id,
            name: p.name,
            category: p.category,
            family: p.family ?? "",
            meta: p.meta ?? null,
            descriptors: J(p.descriptors ?? []),
            status: "published",
            featured: p.featured ? 1 : 0,
            sort: i,
            created_at: now(),
            updated_at: now(),
            published_at: now(),
          },
        },
        { upsert: true }
      );
    }
  }
}

export async function seedNavigation() {
  const existing = await NavItem.countDocuments();
  if (existing > 0) return;
  const rows: Record<string, unknown>[] = [];
  primaryNav.forEach((n, i) => {
    rows.push({ location: "header", label: n.label, href: n.href, note: null, heading: null, mega: "mega" in n ? n.mega : "", sort: (i + 1) * 10, visible: 1 });
  });
  productMegaMenu.forEach((col, ci) => {
    col.items.forEach((it, ii) => {
      rows.push({ location: "mega", label: it.label, href: it.href, note: it.note ?? null, heading: col.heading, mega: "", sort: ci * 100 + (ii + 1) * 10, visible: 1 });
    });
  });
  footerNav.forEach((col, ci) => {
    col.links.forEach((l, li) => {
      rows.push({ location: "footer", label: l.label, href: l.href, note: null, heading: col.heading, mega: "", sort: ci * 100 + (li + 1) * 10, visible: 1 });
    });
  });
  legalNav.forEach((l, i) => {
    rows.push({ location: "legal", label: l.label, href: l.href, note: null, heading: null, mega: "", sort: (i + 1) * 10, visible: 1 });
  });
  // Several build workers / serverless cold starts can get past the check above
  // at the same time. Fixed ids give INSERT OR IGNORE semantics, so the menu is
  // stored once however many of them race. The ids are reserved first so links
  // added later from the console never collide with them.
  await Counter.updateOne({ _id: "nav_items" }, { $max: { seq: rows.length } }, { upsert: true }).exec();
  await NavItem.bulkWrite(
    rows.map((r, i) => ({ updateOne: { filter: { _id: i + 1 }, update: { $setOnInsert: r }, upsert: true } })),
    { ordered: false }
  );
}

/** Removes the extra copies of each menu link left behind by the earlier, racy seeding. */
async function removeDuplicateNavItems() {
  // Visible links first, then menu order: the copy visitors already see first is
  // the one that stays, so labels, URLs and order are unchanged.
  const items = await NavItem.find().sort({ visible: -1, sort: 1, _id: 1 }).exec();
  const seen = new Set<string>();
  const extras: number[] = [];
  for (const n of items) {
    const key = JSON.stringify([n.location, n.heading || "", n.label, n.href]);
    if (seen.has(key)) extras.push(n._id);
    else seen.add(key);
  }
  if (!extras.length) return;
  await NavItem.deleteMany({ _id: { $in: extras } }).exec();
  console.log(`[cms] removed ${extras.length} duplicate nav items`);
}

export async function seedBlogIfEmpty() {
  const existing = await BlogPost.countDocuments();
  if (existing > 0) return;
  for (const r of PageDefaults.resourcesSeed) {
    await BlogPost.create({
      _id: await nextId("blog_posts"),
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      category: r.category,
      tags: J([]),
      author: "LIVE PHARMA Desk",
      cover_image: r.cover.src,
      cover_alt: r.cover.alt,
      intro: r.intro,
      sections: J(r.sections),
      takeaway: r.takeaway,
      read_time: r.readTime,
      status: "published",
      published_at: new Date(r.date).toISOString(),
      created_at: now(),
      updated_at: now(),
    });
  }
}

/** Bootstrap everything public-facing. Safe to call on every request (cheap checks). */
export async function ensureSeed() {
  await connectDb();
  // Provision the env-configured Super Admin (ADMIN_EMAIL / ADMIN_PASSWORD)
  // on first start. ensureEnvSuperAdmin() is a no-op once any user exists,
  // so an existing account is never reset by a restart or an env change.
  try {
    await ensureEnvSuperAdmin();
  } catch {
    /* ignore */
  }
  // "1" = seeded before the duplicate-menu fix, "2" = seeded and de-duplicated.
  // The clean-up therefore runs once per database and never touches later edits.
  const seeded = await Setting.findById("seeded").select("value").exec();
  if (seeded?.value === "2") return;
  if (!seeded) {
    await seedContentDefaults();
    await seedCategoriesAndProducts();
    await seedNavigation();
    await seedBlogIfEmpty();
  }
  await removeDuplicateNavItems();
  await Setting.findOneAndUpdate({ _id: "seeded" }, { $set: { value: "2", updated_at: now() } }, { upsert: true }).exec();
}

/* ------------------------------------------------------------------ */
/*  First super admin — env-driven or interactive setup screen         */
/* ------------------------------------------------------------------ */
export async function createFirstSuperAdmin(name: string, email: string, password: string) {
  await connectDb();
  const existing = await User.countDocuments();
  if (existing > 0) throw new Error("Setup has already been completed.");
  const user = await User.create({
    _id: await nextId("users"),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password_hash: hashPassword(password),
    role: "super_admin",
    active: 1,
    created_at: now(),
    updated_at: now(),
  });
  return Number(user._id);
}

export async function ensureEnvSuperAdmin() {
  // Server-only: credentials are read from the backend environment and are
  // never exposed to frontend code or any API response. The password is
  // stored only as a scrypt hash (hashPassword) — never in plain text.
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password.trim()) return false;
  await connectDb();
  const existing = await User.countDocuments();
  if (existing > 0) return false;
  await User.create({
    _id: await nextId("users"),
    name: (process.env.ADMIN_NAME || "").trim() || "Super Admin",
    email,
    password_hash: hashPassword(password),
    role: "super_admin",
    active: 1,
    created_at: now(),
    updated_at: now(),
  });
  return true;
}

/** Run seed at module load in server contexts (guarded, never throws). */
void (async () => {
  try {
    await ensureSeed();
  } catch (e) {
    console.error("[cms] seed error", e);
  }
})();
