/**
 * One-off SQLite → PostgreSQL data import for HIVA.
 *
 * Source amounts were stored as toman × 100 (integer minor units); every value
 * here is divided by 100 and stored as integer toman. The source database is
 * opened read-only and is never modified.
 *
 * Run with: node scripts/import-sqlite.mjs [path-to-sqlite]
 */
import { DatabaseSync } from "node:sqlite";
import { PrismaClient } from "@prisma/client";

const sourcePath = process.argv[2] ?? "prisma/dev.db";
const sqlite = new DatabaseSync(sourcePath, { readOnly: true });
const db = new PrismaClient();

const rows = (table) => sqlite.prepare(`SELECT * FROM "${table}"`).all();
const toman = (minorUnits) => {
  if (minorUnits === null || minorUnits === undefined) return null;
  if (!Number.isInteger(minorUnits) || minorUnits % 100 !== 0) {
    throw new Error(`Refusing to convert non-exact minor unit value: ${minorUnits}`);
  }
  return minorUnits / 100;
};
const date = (value) => (value ? new Date(value) : null);

async function main() {
  console.log(`Importing from ${sourcePath}`);

  for (const row of rows("User")) {
    await db.user.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        name: row.name,
        email: row.email,
        passwordHash: row.passwordHash,
        role: row.role,
        phone: row.phone,
        company: row.company,
        isActive: Boolean(row.isActive),
        lastLoginAt: date(row.lastLoginAt),
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("Asset")) {
    await db.asset.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        filename: row.filename,
        originalName: row.originalName,
        url: row.url,
        mimeType: row.mimeType,
        size: row.size,
        width: row.width,
        height: row.height,
        alt: row.alt,
        folder: row.folder,
        createdAt: date(row.createdAt),
      },
    });
  }

  for (const row of rows("Category")) {
    await db.category.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        imageUrl: row.imageUrl,
        sortOrder: row.sortOrder,
        isActive: Boolean(row.isActive),
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("Collection")) {
    await db.collection.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        imageUrl: row.imageUrl,
        isFeatured: Boolean(row.isFeatured),
        sortOrder: row.sortOrder,
        isActive: Boolean(row.isActive),
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("Product")) {
    await db.product.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        name: row.name,
        slug: row.slug,
        subtitle: row.subtitle,
        description: row.description,
        story: row.story,
        categoryId: row.categoryId,
        collectionId: row.collectionId,
        priceToman: toman(row.price),
        compareAtPriceToman: toman(row.compareAtPrice),
        wholesalePriceToman: toman(row.wholesalePrice),
        moq: row.moq,
        currency: "IRT",
        material: row.material,
        care: row.care,
        origin: row.origin,
        status: row.status,
        isFeatured: Boolean(row.isFeatured),
        attributes: row.attributes,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("ProductImage")) {
    await db.productImage.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        productId: row.productId,
        assetId: row.assetId,
        url: row.url,
        alt: row.alt,
        sortOrder: row.sortOrder,
      },
    });
  }

  for (const row of rows("ProductVariant")) {
    await db.productVariant.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        productId: row.productId,
        size: row.size,
        color: row.color,
        colorHex: row.colorHex,
        sku: row.sku,
        stock: row.stock,
        priceDeltaToman: toman(row.priceDelta) ?? 0,
        isActive: Boolean(row.isActive),
      },
    });
    if (row.stock > 0) {
      await db.inventoryMovement.create({
        data: {
          variantId: row.id,
          type: "INITIAL_STOCK",
          quantity: row.stock,
          stockBefore: 0,
          stockAfter: row.stock,
          reason: "انتقال داده از SQLite",
          actorLabel: "sqlite-import",
        },
      });
    }
  }

  for (const row of rows("Banner")) {
    await db.banner.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        name: row.name,
        location: row.location,
        kicker: row.kicker,
        title: row.title,
        subtitle: row.subtitle,
        ctaLabel: row.ctaLabel,
        ctaHref: row.ctaHref,
        secondaryLabel: row.secondaryLabel,
        secondaryHref: row.secondaryHref,
        imageUrl: row.imageUrl,
        mobileImageUrl: row.mobileImageUrl,
        focalX: row.focalX,
        focalY: row.focalY,
        scale: row.scale,
        height: row.height,
        overlay: row.overlay,
        textAlign: row.textAlign,
        isActive: Boolean(row.isActive),
        startsAt: date(row.startsAt),
        endsAt: date(row.endsAt),
        sortOrder: row.sortOrder,
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("HomeSection")) {
    await db.homeSection.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        type: row.type,
        eyebrow: row.eyebrow,
        title: row.title,
        subtitle: row.subtitle,
        body: row.body,
        imageUrl: row.imageUrl,
        mobileImageUrl: row.mobileImageUrl,
        ctaLabel: row.ctaLabel,
        ctaHref: row.ctaHref,
        secondaryLabel: row.secondaryLabel,
        secondaryHref: row.secondaryHref,
        settings: row.settings,
        sortOrder: row.sortOrder,
        isEnabled: Boolean(row.isEnabled),
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("SiteTheme")) {
    await db.siteTheme.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        draft: row.draft,
        published: row.published,
        publishedAt: date(row.publishedAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("CmsPage")) {
    await db.cmsPage.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        slug: row.slug,
        title: row.title,
        subtitle: row.subtitle,
        heroImageUrl: row.heroImageUrl,
        content: row.content,
        seoTitle: row.seoTitle,
        seoDescription: row.seoDescription,
        status: row.status,
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("Inquiry")) {
    await db.inquiry.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        reference: row.reference,
        type: row.type,
        name: row.name,
        businessName: row.businessName,
        email: row.email,
        phone: row.phone,
        country: row.country,
        cooperationType: row.cooperationType,
        productType: row.productType,
        quantity: row.quantity,
        fabricOwnership: row.fabricOwnership,
        message: row.message,
        notes: row.notes,
        attachmentUrl: row.attachmentUrl,
        status: row.status,
        adminNote: row.adminNote,
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("Order")) {
    await db.order.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        orderNumber: row.orderNumber,
        userId: row.userId,
        customerName: row.customerName,
        email: row.email,
        phone: row.phone,
        company: row.company,
        addressLine1: row.addressLine1,
        addressLine2: row.addressLine2,
        city: row.city,
        region: row.region,
        postalCode: row.postalCode,
        country: row.country,
        notes: row.notes,
        subtotalToman: toman(row.subtotal),
        shippingToman: toman(row.shipping) ?? 0,
        totalToman: toman(row.total),
        currency: "IRT",
        status: row.status,
        paymentStatus: row.paymentStatus,
        channel: row.channel,
        createdAt: date(row.createdAt),
        updatedAt: date(row.updatedAt),
      },
    });
  }

  for (const row of rows("OrderItem")) {
    await db.orderItem.upsert({
      where: { id: row.id },
      update: {},
      create: {
        id: row.id,
        orderId: row.orderId,
        productId: row.productId,
        variantId: row.variantId,
        name: row.name,
        size: row.size,
        color: row.color,
        sku: row.sku,
        unitPriceToman: toman(row.unitPrice),
        quantity: row.quantity,
        lineTotalToman: toman(row.lineTotal),
      },
    });
  }

  const counts = {
    users: await db.user.count(),
    assets: await db.asset.count(),
    categories: await db.category.count(),
    collections: await db.collection.count(),
    products: await db.product.count(),
    images: await db.productImage.count(),
    variants: await db.productVariant.count(),
    banners: await db.banner.count(),
    sections: await db.homeSection.count(),
    pages: await db.cmsPage.count(),
    inquiries: await db.inquiry.count(),
    orders: await db.order.count(),
    items: await db.orderItem.count(),
    movements: await db.inventoryMovement.count(),
  };
  console.log("Imported counts:", counts);

  const stock = await db.productVariant.aggregate({ _sum: { stock: true } });
  const ledger = await db.inventoryMovement.aggregate({ _sum: { quantity: true } });
  console.log("Stock total:", stock._sum.stock, "Ledger total:", ledger._sum.quantity);

  const mismatch = await db.$queryRaw`
    SELECT v.id, v.stock, COALESCE(SUM(m.quantity), 0)::int AS ledger
    FROM "ProductVariant" v
    LEFT JOIN "InventoryMovement" m ON m."variantId" = v.id
    GROUP BY v.id, v.stock
    HAVING v.stock <> COALESCE(SUM(m.quantity), 0)
  `;
  console.log("Variants whose stock does not match the ledger:", mismatch);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
