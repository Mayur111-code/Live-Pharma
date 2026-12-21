import type { MetadataRoute } from "next";
import { seoSettings, siteUrl } from "@/lib/cms/public";

export const dynamic = "force-dynamic";

export default async function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  let index = true;
  try {
    index = (await seoSettings()).index !== false;
  } catch {
    /* default allow */
  }
  return {
    rules: [{ userAgent: "*", allow: index ? "/" : undefined, disallow: ["/api/", "/admin", "/admin/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
