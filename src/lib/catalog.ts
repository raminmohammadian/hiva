import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { jsonParse } from "@/lib/utils";

export const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const }, take: 2 },
  category: { select: { name: true, slug: true } },
  variants: { where: { isActive: true }, orderBy: { stock: "desc" as const } },
};

export type ProductCard = Awaited<ReturnType<typeof getFeaturedProducts>>[number];

export const getFeaturedProducts = cache(async (limit = 6) => {
  return db.product.findMany({
    where: { status: "ACTIVE" },
    include: productCardInclude,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
});

export type ShopFilters = {
  q?: string;
  category?: string;
  collection?: string;
  size?: string;
  color?: string;
  sort?: string;
  availability?: string;
};

export async function getShopProducts(filters: ShopFilters) {
  const where: Record<string, unknown> = { status: "ACTIVE" };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q } },
      { subtitle: { contains: filters.q } },
      { description: { contains: filters.q } },
      { material: { contains: filters.q } },
    ];
  }
  if (filters.category) where.category = { slug: filters.category };
  if (filters.collection) where.collection = { slug: filters.collection };
  if (filters.size) where.variants = { some: { size: filters.size, isActive: true } };
  if (filters.color) where.variants = { some: { color: filters.color, isActive: true } };
  if (filters.availability === "in-stock") {
    where.variants = { some: { stock: { gt: 0 }, isActive: true } };
  }

  const orderBy =
    filters.sort === "price-asc"
      ? [{ priceToman: "asc" as const }]
      : filters.sort === "price-desc"
        ? [{ priceToman: "desc" as const }]
        : filters.sort === "name"
          ? [{ name: "asc" as const }]
          : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  return db.product.findMany({ where, include: productCardInclude, orderBy });
}

export async function getShopFacets() {
  const [categories, collections, variants] = await Promise.all([
    db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
    db.collection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
    db.productVariant.findMany({
      where: { isActive: true, product: { status: "ACTIVE" } },
      select: { size: true, color: true, colorHex: true },
    }),
  ]);

  const sizes = Array.from(new Set(variants.map((v) => v.size)));
  const colorMap = new Map<string, string | null>();
  variants.forEach((v) => colorMap.set(v.color, v.colorHex));
  const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({ name, hex }));

  return { categories, collections, sizes, colors };
}

export const getProductBySlug = cache(async (slug: string) => {
  return db.product.findFirst({
    where: { slug, status: "ACTIVE" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: [{ color: "asc" }, { size: "asc" }] },
      category: true,
      collection: true,
    },
  });
});

export const getHomeSections = cache(async () => {
  const sections = await db.homeSection.findMany({
    where: { isEnabled: true },
    orderBy: { sortOrder: "asc" },
  });
  return sections.map((section) => ({
    ...section,
    settings: jsonParse<Record<string, string | number | boolean>>(section.settings, {}),
  }));
});

export type HomeSectionWithSettings = Awaited<ReturnType<typeof getHomeSections>>[number];

export async function getBanners(location: string) {
  const now = new Date();
  return db.banner.findMany({
    where: {
      location,
      isActive: true,
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
      ],
    },
    orderBy: { sortOrder: "asc" },
  });
}

export const getCollections = cache(async () => {
  return db.collection.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
});

export const getCategories = cache(async () => {
  return db.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });
});

export async function getCollectionBySlug(slug: string) {
  return db.collection.findFirst({
    where: { slug, isActive: true },
    include: {
      products: {
        where: { status: "ACTIVE" },
        include: productCardInclude,
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getAdminStats() {
  const [orders, revenue, customers, products, inquiries, manufacturing, lowStock] = await Promise.all([
    db.order.count(),
    db.order.aggregate({ _sum: { totalToman: true }, where: { status: { not: "CANCELLED" } } }),
    db.user.count({ where: { role: "CUSTOMER" } }),
    db.product.count(),
    db.inquiry.count({ where: { type: "WHOLESALE", status: { notIn: ["WON", "CLOSED"] } } }),
    db.inquiry.count({ where: { type: "MANUFACTURING", status: { notIn: ["WON", "CLOSED"] } } }),
    db.productVariant.count({ where: { isActive: true, stock: { lte: 3 } } }),
  ]);
  return {
    orders,
    revenue: revenue._sum.totalToman ?? 0,
    customers,
    products,
    wholesaleInquiries: inquiries,
    manufacturingRequests: manufacturing,
    lowStock,
  };
}
