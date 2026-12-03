"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { recordMovement, setStock } from "@/lib/inventory";
import { isOrderStatus, isPaymentStatus } from "@/lib/order-status";
import { changeOrderStatus, OrderTransitionError } from "@/lib/order-service";
import {
  backTo,
  getString,
  parseOptionalInt,
  parseTomanInput,
  parseVariantLines,
  slugifyName,
} from "@/lib/admin-utils";

async function guard() {
  const user = await requireAdmin();
  if (!user) throw new Error("دسترسی غیرمجاز");
  return user;
}

function revalidateCatalog() {
  revalidatePath("/", "layout");
}

export async function saveProduct(formData: FormData) {
  const user = await guard();

  const id = getString(formData, "id");
  const name = getString(formData, "name");
  const categoryId = getString(formData, "categoryId");
  const priceToman = parseTomanInput(formData.get("price"));
  const compareAtPriceToman = parseTomanInput(formData.get("compareAtPriceToman"));
  const wholesalePriceToman = parseTomanInput(formData.get("wholesalePriceToman"));
  const status = getString(formData, "status") || "DRAFT";

  if (!name || !categoryId || priceToman === null || priceToman <= 0) {
    backTo(id ? `/admin/products/${id}` : "/admin/products/new", {
      error: "نام، دسته و قیمت معتبر (عدد صحیح تومان) الزامی هستند",
    });
  }
  if (compareAtPriceToman !== null && compareAtPriceToman < priceToman) {
    backTo(id ? `/admin/products/${id}` : "/admin/products/new", {
      error: "قیمت پیش از تخفیف نمی‌تواند کمتر از قیمت فروش باشد",
    });
  }
  if (wholesalePriceToman !== null && wholesalePriceToman > priceToman) {
    backTo(id ? `/admin/products/${id}` : "/admin/products/new", {
      error: "قیمت عمده نمی‌تواند بیشتر از قیمت خرده باشد",
    });
  }

  const baseSlug = slugifyName(getString(formData, "slug") || name);
  let slug = baseSlug;
  const clash = await db.product.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const images = formData
    .getAll("imageUrls")
    .flatMap((value) => String(value).split("\n"))
    .map((value) => value.trim())
    .filter(Boolean);

  const data = {
    name,
    slug,
    subtitle: getString(formData, "subtitle") || null,
    description: getString(formData, "description"),
    story: getString(formData, "story") || null,
    categoryId,
    collectionId: getString(formData, "collectionId") || null,
    priceToman,
    compareAtPriceToman,
    wholesalePriceToman,
    moq: parseOptionalInt(formData.get("moq")),
    currency: "IRT",
    material: getString(formData, "material") || null,
    care: getString(formData, "care") || null,
    origin: getString(formData, "origin") || null,
    status,
    isFeatured: formData.get("isFeatured") === "on",
    seoTitle: getString(formData, "seoTitle") || null,
    seoDescription: getString(formData, "seoDescription") || null,
  };

  const before = id
    ? await db.product.findUnique({
        where: { id },
        select: { priceToman: true, compareAtPriceToman: true, wholesalePriceToman: true, status: true },
      })
    : null;

  let productId = id;
  if (id) {
    await db.product.update({ where: { id }, data });
  } else {
    const created = await db.product.create({ data });
    productId = created.id;
  }

  if (images.length > 0) {
    await db.productImage.deleteMany({ where: { productId } });
    await db.productImage.createMany({
      data: images.slice(0, 8).map((url, index) => ({
        productId: productId!,
        url,
        alt: `${name} ${index + 1}`,
        sortOrder: index,
      })),
    });
  }

  const variantsRaw = getString(formData, "variantLines");
  if (variantsRaw) {
    const variants = parseVariantLines(variantsRaw);
    if (variants.length > 0) {
      await db.$transaction(async (tx) => {
        const existing = await tx.productVariant.findMany({ where: { productId } });
        const keep = new Set<string>();

        for (const variant of variants.slice(0, 60)) {
          let sku = variant.sku;
          const duplicate = await tx.productVariant.findUnique({ where: { sku } });
          if (duplicate && duplicate.productId !== productId) {
            sku = `${variant.sku}-${Math.floor(Math.random() * 900 + 100)}`;
          }
          const match = existing.find((row) => row.sku === variant.sku);
          if (match) {
            keep.add(match.id);
            await tx.productVariant.update({
              where: { id: match.id },
              data: {
                size: variant.size,
                color: variant.color,
                colorHex: variant.colorHex,
                priceDeltaToman: variant.priceDeltaToman ?? 0,
                stock: variant.stock,
              },
            });
            if (variant.stock !== match.stock) {
              await recordMovement(tx, {
                variantId: match.id,
                type: "INVENTORY_CORRECTION",
                quantity: variant.stock - match.stock,
                stockBefore: match.stock,
                stockAfter: variant.stock,
                reason: "ویرایش گونه‌ها در فرم محصول",
                actorId: user.id,
                actorLabel: user.email,
              });
            }
          } else {
            const createdVariant = await tx.productVariant.create({
              data: {
                productId: productId!,
                size: variant.size,
                color: variant.color,
                colorHex: variant.colorHex,
                sku,
                stock: variant.stock,
                priceDeltaToman: variant.priceDeltaToman ?? 0,
              },
            });
            keep.add(createdVariant.id);
            await recordMovement(tx, {
              variantId: createdVariant.id,
              type: "INITIAL_STOCK",
              quantity: variant.stock,
              stockBefore: 0,
              stockAfter: variant.stock,
              reason: "ایجاد گونه",
              actorId: user.id,
              actorLabel: user.email,
            });
          }
        }

        for (const row of existing) {
          if (!keep.has(row.id)) {
            await tx.productVariant.delete({ where: { id: row.id } });
          }
        }
      });
    }
  }

  await audit({
    actor: user,
    action: "PRICE_CHANGE",
    entityType: "Product",
    entityId: productId,
    summary: `ذخیرهٔ محصول ${name}`,
    before,
    after: { priceToman, compareAtPriceToman, wholesalePriceToman, status },
  });

  revalidateCatalog();
  backTo("/admin/products", { saved: id ? "محصول به‌روزرسانی شد" : "محصول ساخته شد" });
}

export async function deleteProduct(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  await db.product.delete({ where: { id } }).catch(() => null);
  await audit({
    actor: user,
    action: "CONTENT_DELETE",
    entityType: "Product",
    entityId: id,
    summary: "حذف محصول",
  });
  revalidateCatalog();
  backTo("/admin/products", { saved: "محصول حذف شد" });
}

/* --------------------------------- Variants -------------------------------- */

export async function addVariant(formData: FormData) {
  const user = await guard();
  const productId = getString(formData, "productId");
  const size = getString(formData, "size").toUpperCase();
  const color = getString(formData, "color");
  const sku = getString(formData, "sku") || `HV-${Date.now()}`;
  const stock = Math.max(0, parseOptionalInt(formData.get("stock")) ?? 0);

  if (!productId || !size || !color) backTo("/admin/inventory", { error: "محصول، سایز و رنگ الزامی هستند" });

  const duplicate = await db.productVariant.findUnique({ where: { sku } });
  if (duplicate) backTo("/admin/inventory", { error: "این SKU از قبل وجود دارد" });

  await db.$transaction(async (tx) => {
    const variant = await tx.productVariant.create({
      data: {
        productId,
        size,
        color,
        colorHex: getString(formData, "colorHex") || null,
        sku,
        stock,
        priceDeltaToman: parseTomanInput(formData.get("priceDeltaToman")) ?? 0,
      },
    });
    if (stock > 0) {
      await recordMovement(tx, {
        variantId: variant.id,
        type: "INITIAL_STOCK",
        quantity: stock,
        stockBefore: 0,
        stockAfter: stock,
        reason: "موجودی اولیه هنگام ایجاد گونه",
        actorId: user.id,
        actorLabel: user.email,
      });
    }
  });

  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه اضافه شد" });
}

export async function updateVariantStock(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const stock = Math.max(0, parseOptionalInt(formData.get("stock")) ?? 0);

  const before = await db.productVariant.findUnique({ where: { id }, select: { stock: true, sku: true } });
  if (!before) backTo("/admin/inventory", { error: "گونه پیدا نشد" });

  await db.$transaction(async (tx) => {
    await setStock(tx, {
      variantId: id,
      stock,
      type: stock >= before.stock ? "MANUAL_INCREASE" : "MANUAL_DECREASE",
      reason: "ویرایش دستی موجودی از پنل",
      actorId: user.id,
      actorLabel: user.email,
    });
  });

  await audit({
    actor: user,
    action: "STOCK_ADJUSTMENT",
    entityType: "ProductVariant",
    entityId: id,
    summary: `تغییر موجودی ${before.sku} از ${before.stock} به ${stock}`,
    before: { stock: before.stock },
    after: { stock },
  });

  revalidateCatalog();
  backTo("/admin/inventory", { saved: "موجودی به‌روزرسانی شد" });
}

export async function toggleVariant(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const variant = await db.productVariant.findUnique({ where: { id } });
  if (variant) {
    await db.productVariant.update({ where: { id }, data: { isActive: !variant.isActive } });
    await audit({
      actor: user,
      action: "STOCK_ADJUSTMENT",
      entityType: "ProductVariant",
      entityId: id,
      summary: `${variant.isActive ? "غیرفعال" : "فعال"} کردن گونه ${variant.sku}`,
      before: { isActive: variant.isActive },
      after: { isActive: !variant.isActive },
    });
  }
  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه به‌روزرسانی شد" });
}

export async function deleteVariant(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const variant = await db.productVariant.findUnique({ where: { id }, select: { sku: true } });
  await db.productVariant.delete({ where: { id } }).catch(() => null);
  await audit({
    actor: user,
    action: "STOCK_ADJUSTMENT",
    entityType: "ProductVariant",
    entityId: id,
    summary: `حذف گونه ${variant?.sku ?? id}`,
  });
  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه حذف شد" });
}

/* --------------------------- Categories & collections ----------------------- */

export async function saveCategory(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const name = getString(formData, "name");
  if (!name) backTo("/admin/categories", { error: "نام دسته الزامی است" });

  const data = {
    name,
    slug: slugifyName(getString(formData, "slug") || name),
    description: getString(formData, "description") || null,
    imageUrl: getString(formData, "imageUrl") || null,
    sortOrder: parseOptionalInt(formData.get("sortOrder")) ?? 0,
    isActive: formData.get("isActive") === "on",
  };

  let entityId = id;
  try {
    if (id) await db.category.update({ where: { id }, data });
    else entityId = (await db.category.create({ data })).id;
  } catch {
    backTo("/admin/categories", { error: "این شناسه قبلاً استفاده شده است" });
  }

  await audit({
    actor: user,
    action: "CONTENT_PUBLISH",
    entityType: "Category",
    entityId,
    summary: `ذخیرهٔ دسته ${name}`,
    after: data,
  });

  revalidateCatalog();
  backTo("/admin/categories", { saved: "دسته ذخیره شد" });
}

export async function saveCollection(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const name = getString(formData, "name");
  if (!name) backTo("/admin/categories", { error: "نام مجموعه الزامی است" });

  const data = {
    name,
    slug: slugifyName(getString(formData, "slug") || name),
    description: getString(formData, "description") || null,
    imageUrl: getString(formData, "imageUrl") || null,
    isFeatured: formData.get("isFeatured") === "on",
    sortOrder: parseOptionalInt(formData.get("sortOrder")) ?? 0,
    isActive: formData.get("isActive") === "on",
  };

  let entityId = id;
  try {
    if (id) await db.collection.update({ where: { id }, data });
    else entityId = (await db.collection.create({ data })).id;
  } catch {
    backTo("/admin/categories", { error: "این شناسه قبلاً استفاده شده است" });
  }

  await audit({
    actor: user,
    action: "CONTENT_PUBLISH",
    entityType: "Collection",
    entityId,
    summary: `ذخیرهٔ مجموعه ${name}`,
    after: data,
  });

  revalidateCatalog();
  backTo("/admin/categories", { saved: "مجموعه ذخیره شد" });
}

export async function deleteCategory(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) backTo("/admin/categories", { error: `ابتدا ${count} محصول این دسته را جابه‌جا یا حذف کنید` });
  await db.category.delete({ where: { id } }).catch(() => null);
  await audit({ actor: user, action: "CONTENT_DELETE", entityType: "Category", entityId: id, summary: "حذف دسته" });
  revalidateCatalog();
  backTo("/admin/categories", { saved: "دسته حذف شد" });
}

export async function deleteCollection(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  await db.product.updateMany({ where: { collectionId: id }, data: { collectionId: null } });
  await db.collection.delete({ where: { id } }).catch(() => null);
  await audit({ actor: user, action: "CONTENT_DELETE", entityType: "Collection", entityId: id, summary: "حذف مجموعه" });
  revalidateCatalog();
  backTo("/admin/categories", { saved: "مجموعه حذف شد" });
}

/* ---------------------------------- Orders --------------------------------- */

export async function updateOrderStatus(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const status = getString(formData, "status");

  if (!isOrderStatus(status)) backTo(`/admin/orders/${id}`, { error: "وضعیت سفارش نامعتبر است" });

  const order = await db.order.findUnique({ where: { id } });
  if (!order) backTo("/admin/orders", { error: "سفارش پیدا نشد" });

  try {
    const result = await changeOrderStatus({ orderId: id, status, actor: user });
    if (!result.changed) {
      backTo(`/admin/orders/${id}`, { saved: "وضعیت بدون تغییر بود" });
    }

    await audit({
      actor: user,
      action: "ORDER_STATUS",
      entityType: "Order",
      entityId: id,
      summary: `تغییر وضعیت سفارش ${order.orderNumber}: ${order.status} → ${status}`,
      before: { status: order.status, stockRestoredAt: order.stockRestoredAt },
      after: { status, stockRestored: result.stockRestored },
    });
  } catch (error) {
    if (error instanceof OrderTransitionError) {
      backTo(`/admin/orders/${id}`, { error: error.message });
    }
    throw error;
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/inventory");
  backTo(`/admin/orders/${id}`, { saved: "سفارش به‌روزرسانی شد" });
}

export async function updatePaymentStatus(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const paymentStatus = getString(formData, "paymentStatus");
  if (!isPaymentStatus(paymentStatus)) {
    backTo(`/admin/orders/${id}`, { error: "وضعیت پرداخت نامعتبر است" });
  }

  const before = await db.order.findUnique({ where: { id }, select: { paymentStatus: true, orderNumber: true } });
  if (!before) backTo("/admin/orders", { error: "سفارش پیدا نشد" });

  await db.order.update({ where: { id }, data: { paymentStatus } });

  await audit({
    actor: user,
    action: "PAYMENT_STATUS",
    entityType: "Order",
    entityId: id,
    summary: `تغییر وضعیت پرداخت ${before.orderNumber}: ${before.paymentStatus} → ${paymentStatus}`,
    before: { paymentStatus: before.paymentStatus },
    after: { paymentStatus },
  });

  revalidatePath(`/admin/orders/${id}`);
  backTo(`/admin/orders/${id}`, { saved: "وضعیت پرداخت به‌روزرسانی شد" });
}

/* --------------------------------- Inquiries -------------------------------- */

export async function updateInquiry(formData: FormData) {
  const user = await guard();
  const id = getString(formData, "id");
  const status = getString(formData, "status");
  const adminNote = getString(formData, "adminNote");
  const returnTo = getString(formData, "returnTo") || "/admin/manufacturing";

  await db.inquiry.update({
    where: { id },
    data: {
      ...(["NEW", "REVIEWING", "QUOTED", "WON", "CLOSED"].includes(status) ? { status } : {}),
      adminNote: adminNote || null,
    },
  });

  await audit({
    actor: user,
    action: "CONTENT_PUBLISH",
    entityType: "Inquiry",
    entityId: id,
    summary: `به‌روزرسانی درخواست (${status || "بدون تغییر وضعیت"})`,
    after: { status, adminNote },
  });

  revalidatePath("/admin/manufacturing");
  revalidatePath("/admin/inquiries");
  backTo(returnTo, { saved: "درخواست به‌روزرسانی شد" });
}
