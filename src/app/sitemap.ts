import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000";
  const staticRoutes = [
    "",
    "/shop",
    "/collections",
    "/about",
    "/manufacturing",
    "/wholesale",
    "/contact",
    "/cart",
    "/account/login",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [products, collections, pages] = await Promise.all([
      db.product.findMany({ where: { status: "ACTIVE" }, select: { slug: true, updatedAt: true } }),
      db.collection.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      db.cmsPage.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    ]);

    return [
      ...staticRoutes,
      ...products.map((product) => ({
        url: `${base}/product/${product.slug}`,
        lastModified: product.updatedAt,
        priority: 0.8,
      })),
      ...collections.map((collection) => ({
        url: `${base}/collections/${collection.slug}`,
        lastModified: collection.updatedAt,
        priority: 0.6,
      })),
      ...pages
        .filter((page) => !page.slug.startsWith("__"))
        .map((page) => ({
          url: `${base}/pages/${page.slug}`,
          lastModified: page.updatedAt,
          priority: 0.4,
        })),
    ];
  } catch {
    return staticRoutes;
  }
}
