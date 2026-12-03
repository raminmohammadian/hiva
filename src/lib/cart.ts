import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";

export const CART_COOKIE = "hiva_cart";
const MAX_LINES = 24;

export type CartLineInput = { variantId: string; quantity: number };

export async function readCartLines(): Promise<CartLineInput[]> {
  const raw = (await cookies()).get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((line): line is CartLineInput => Boolean(line?.variantId) && Number(line?.quantity) > 0)
      .map((line) => ({ variantId: String(line.variantId), quantity: Math.min(10, Math.floor(Number(line.quantity))) }))
      .slice(0, MAX_LINES);
  } catch {
    return [];
  }
}

export async function writeCartLines(lines: CartLineInput[]) {
  const store = await cookies();
  if (lines.length === 0) {
    store.delete(CART_COOKIE);
    return;
  }
  store.set(CART_COOKIE, encodeURIComponent(JSON.stringify(lines.slice(0, MAX_LINES))), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  subtitle: string | null;
  imageUrl: string;
  size: string;
  color: string;
  colorHex: string | null;
  unitPriceToman: number;
  quantity: number;
  stock: number;
  lineTotalToman: number;
};

export type CartSummary = {
  items: CartItem[];
  count: number;
  subtotalToman: number;
  shippingToman: number;
  totalToman: number;
  freeShippingThresholdToman: number;
  currency: string;
};

export const getCart = cache(async (): Promise<CartSummary> => {
  const [lines, settings] = await Promise.all([readCartLines(), getSiteSettings()]);
  if (lines.length === 0) {
    return {
      items: [],
      count: 0,
      subtotalToman: 0,
      shippingToman: 0,
      totalToman: 0,
      freeShippingThresholdToman: settings.freeShippingThresholdToman,
      currency: settings.currency,
    };
  }

  const variants = await db.productVariant.findMany({
    where: { id: { in: lines.map((l) => l.variantId) }, isActive: true },
    include: {
      product: {
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
  });

  const items: CartItem[] = [];
  for (const line of lines) {
    const variant = variants.find((v) => v.id === line.variantId);
    if (!variant || variant.product.status !== "ACTIVE") continue;
    const quantity = Math.min(line.quantity, Math.max(0, variant.stock));
    if (quantity <= 0) continue;
    const unitPriceToman = variant.product.priceToman + variant.priceDeltaToman;
    items.push({
      variantId: variant.id,
      productId: variant.productId,
      slug: variant.product.slug,
      name: variant.product.name,
      subtitle: variant.product.subtitle,
      imageUrl: variant.product.images[0]?.url ?? "/media/product-oxford.jpg",
      size: variant.size,
      color: variant.color,
      colorHex: variant.colorHex,
      unitPriceToman,
      quantity,
      stock: variant.stock,
      lineTotalToman: unitPriceToman * quantity,
    });
  }

  const subtotalToman = items.reduce((sum, item) => sum + item.lineTotalToman, 0);
  const shippingToman =
    items.length === 0 || subtotalToman >= settings.freeShippingThresholdToman ? 0 : settings.shippingFlatRateToman;

  return {
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalToman,
    shippingToman,
    totalToman: subtotalToman + shippingToman,
    freeShippingThresholdToman: settings.freeShippingThresholdToman,
    currency: settings.currency,
  };
});
