import type { MetadataRoute } from "next";
import { publicCategories, publicPosts, publicPages, seoSettings, siteUrl } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export default async function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = siteUrl();
  const seo = await seoSettings();
  if (seo.sitemapEnabled === false) return [];

  const staticRoutes: { path: string; priority: number; freq: "weekly" | "monthly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/about", priority: 0.8, freq: "monthly" },
    { path: "/products", priority: 0.9, freq: "weekly" },
    { path: "/industries", priority: 0.7, freq: "monthly" },
    { path: "/services", priority: 0.8, freq: "monthly" },
    { path: "/quality-compliance", priority: 0.7, freq: "monthly" },
    { path: "/global-presence", priority: 0.7, freq: "monthly" },
    { path: "/resources", priority: 0.7, freq: "monthly" },
    { path: "/contact", priority: 0.8, freq: "monthly" },
    { path: "/request-a-quote", priority: 0.9, freq: "monthly" },
    { path: "/privacy-policy", priority: 0.2, freq: "monthly" },
    { path: "/terms-of-use", priority: 0.2, freq: "monthly" },
  ];

  let categories: { slug: string }[] = [];
  let posts: { slug: string; date: string }[] = [];
  let pages: { slug: string; updated_at: string; noindex: number }[] = [];
  try {
    categories = await publicCategories();
    posts = await publicPosts();
    pages = (await publicPages()).filter((p) => !p.noindex);
  } catch {
    /* database unavailable at build time — static routes still respond */
  }

  return [
    ...staticRoutes.map((r) => ({
      url: `${base}${r.path}`,
      lastModified: now,
      changeFrequency: r.freq,
      priority: r.priority,
    })),
    ...categories.map((c) => ({
      url: `${base}/products/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...posts.map((r) => ({
      url: `${base}/resources/${r.slug}`,
      lastModified: new Date(r.date),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...pages.map((p) => ({
      url: `${base}/p/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
