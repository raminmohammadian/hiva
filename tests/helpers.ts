import { PrismaClient } from "@prisma/client";

export const testDb = new PrismaClient();

export async function resetDatabase() {
  await testDb.$executeRawUnsafe(
    'TRUNCATE "AuditLog", "InventoryMovement", "OrderItem", "Order", "ProductVariant", "ProductImage", "Product", "Collection", "Category", "Banner", "HomeSection", "SiteTheme", "CmsPage", "Inquiry", "Asset", "User" RESTART IDENTITY CASCADE',
  );
}

let counter = 0;

export async function createProductFixture(options: { stock?: number; priceToman?: number; secondStock?: number } = {}) {
  counter += 1;
  const suffix = `${Date.now()}-${counter}`;
  const category = await testDb.category.create({
    data: { name: `دستهٔ تست ${suffix}`, slug: `test-category-${suffix}` },
  });
  const product = await testDb.product.create({
    data: {
      name: `پیراهن تست ${suffix}`,
      slug: `test-product-${suffix}`,
      description: "محصول تست",
      categoryId: category.id,
      priceToman: options.priceToman ?? 1_000_000,
      currency: "IRT",
      status: "ACTIVE",
    },
  });
  const first = await testDb.productVariant.create({
    data: {
      productId: product.id,
      size: "M",
      color: "شیری",
      sku: `TEST-${suffix}-M`,
      stock: options.stock ?? 5,
      priceDeltaToman: 0,
    },
  });
  const second = await testDb.productVariant.create({
    data: {
      productId: product.id,
      size: "L",
      color: "شیری",
      sku: `TEST-${suffix}-L`,
      stock: options.secondStock ?? 5,
      priceDeltaToman: 0,
    },
  });
  return { category, product, first, second };
}

export const customer = {
  customerName: "مشتری تست",
  email: "test@example.com",
  phone: "09120000000",
  addressLine1: "خیابان تست",
  city: "تهران",
  country: "ایران",
};

export const shipping = { freeShippingThresholdToman: 5_000_000, shippingFlatRateToman: 100_000 };
