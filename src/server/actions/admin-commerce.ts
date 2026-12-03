"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  backTo,
  dollarsToCents,
  getString,
  parseOptionalInt,
  parseVariantLines,
  slugifyName,
} from "@/lib/admin-utils";

async function guard() {
  const user = await requireAdmin();
  if (!user) throw new Error("Not authorised");
  return user;
}

function revalidateCatalog() {
  revalidatePath("/", "layout");
}

export async function saveProduct(formData: FormData) {
  const user = await guard();
  if (!user) return;

  const id = getString(formData, "id");
  const name = getString(formData, "name");
  const categoryId = getString(formData, "categoryId");
  const price = dollarsToCents(formData.get("price"));
  const status = getString(formData, "status") || "DRAFT";

  if (!name || !categoryId || price === null) {
    backTo(id ? `/admin/products/${id}` : "/admin/products/new", {
      error: "نام، دسته و قیمت معتبر الزامی هستند",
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
    price,
    compareAtPrice: dollarsToCents(formData.get("compareAtPrice")),
    wholesalePrice: dollarsToCents(formData.get("wholesalePrice")),
    moq: parseOptionalInt(formData.get("moq")),
    material: getString(formData, "material") || null,
    care: getString(formData, "care") || null,
    origin: getString(formData, "origin") || null,
    status,
    isFeatured: formData.get("isFeatured") === "on",
    seoTitle: getString(formData, "seoTitle") || null,
    seoDescription: getString(formData, "seoDescription") || null,
  };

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
        alt: `${name} image ${index + 1}`,
        sortOrder: index,
      })),
    });
  }

  const variantsRaw = getString(formData, "variantLines");
  if (variantsRaw) {
    const variants = parseVariantLines(variantsRaw);
    if (variants.length > 0) {
      await db.productVariant.deleteMany({ where: { productId } });
      for (const variant of variants.slice(0, 60)) {
        const duplicate = await db.productVariant.findUnique({ where: { sku: variant.sku } });
        await db.productVariant.create({
          data: {
            productId: productId!,
            size: variant.size,
            color: variant.color,
            colorHex: variant.colorHex,
            sku: duplicate ? `${variant.sku}-${Math.floor(Math.random() * 900 + 100)}` : variant.sku,
            stock: variant.stock,
            priceDelta: variant.priceDelta ?? 0,
          },
        });
      }
    }
  }

  revalidateCatalog();
  backTo("/admin/products", { saved: id ? "محصول به‌روزرسانی شد" : "محصول ساخته شد" });
}

export async function deleteProduct(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  await db.product.delete({ where: { id } }).catch(() => null);
  revalidateCatalog();
  backTo("/admin/products", { saved: "محصول حذف شد" });
}

/* --------------------------------- Variants -------------------------------- */

export async function addVariant(formData: FormData) {
  await guard();
  const productId = getString(formData, "productId");
  const size = getString(formData, "size").toUpperCase();
  const color = getString(formData, "color");
  const sku = getString(formData, "sku") || `HV-${Date.now()}`;
  const stock = parseOptionalInt(formData.get("stock")) ?? 0;

  if (!productId || !size || !color) backTo("/admin/inventory", { error: "محصول، سایز و رنگ الزامی هستند" });

  const duplicate = await db.productVariant.findUnique({ where: { sku } });
  if (duplicate) backTo("/admin/inventory", { error: "این SKU از قبل وجود دارد" });

  await db.productVariant.create({
    data: {
      productId,
      size,
      color,
      colorHex: getString(formData, "colorHex") || null,
      sku,
      stock,
      priceDelta: dollarsToCents(formData.get("priceDelta")) ?? 0,
    },
  });

  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه اضافه شد" });
}

export async function updateVariantStock(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const stock = Math.max(0, parseOptionalInt(formData.get("stock")) ?? 0);
  await db.productVariant.update({ where: { id }, data: { stock } });
  revalidateCatalog();
  backTo("/admin/inventory", { saved: "موجودی به‌روزرسانی شد" });
}

export async function toggleVariant(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const variant = await db.productVariant.findUnique({ where: { id } });
  if (variant) {
    await db.productVariant.update({ where: { id }, data: { isActive: !variant.isActive } });
  }
  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه به‌روزرسانی شد" });
}

export async function deleteVariant(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  await db.productVariant.delete({ where: { id } }).catch(() => null);
  revalidateCatalog();
  backTo("/admin/inventory", { saved: "گونه حذف شد" });
}

/* --------------------------- Categories & collections ----------------------- */

export async function saveCategory(formData: FormData) {
  await guard();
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

  try {
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data });
  } catch {
    backTo("/admin/categories", { error: "That slug is already in use" });
  }

  revalidateCatalog();
  backTo("/admin/categories", { saved: "دسته ذخیره شد" });
}

export async function saveCollection(formData: FormData) {
  await guard();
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

  try {
    if (id) await db.collection.update({ where: { id }, data });
    else await db.collection.create({ data });
  } catch {
    backTo("/admin/categories", { error: "That slug is already in use" });
  }

  revalidateCatalog();
  backTo("/admin/categories", { saved: "مجموعه ذخیره شد" });
}

export async function deleteCategory(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) backTo("/admin/categories", { error: `Move or delete the ${count} product(s) first` });
  await db.category.delete({ where: { id } }).catch(() => null);
  revalidateCatalog();
  backTo("/admin/categories", { saved: "دسته حذف شد" });
}

export async function deleteCollection(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  await db.product.updateMany({ where: { collectionId: id }, data: { collectionId: null } });
  await db.collection.delete({ where: { id } }).catch(() => null);
  revalidateCatalog();
  backTo("/admin/categories", { saved: "مجموعه حذف شد" });
}

/* ---------------------------------- Orders --------------------------------- */

export async function updateOrderStatus(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const status = getString(formData, "status");
  if (["PENDING", "CONFIRMED", "IN_PRODUCTION", "SHIPPED", "COMPLETED", "CANCELLED"].includes(status)) {
    await db.order.update({ where: { id }, data: { status } });
  }
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  backTo(`/admin/orders/${id}`, { saved: "سفارش به‌روزرسانی شد" });
}

export async function updatePaymentStatus(formData: FormData) {
  await guard();
  const id = getString(formData, "id");
  const paymentStatus = getString(formData, "paymentStatus");
  if (["UNPAID", "PAID", "REFUNDED"].includes(paymentStatus)) {
    await db.order.update({ where: { id }, data: { paymentStatus } });
  }
  revalidatePath(`/admin/orders/${id}`);
  backTo(`/admin/orders/${id}`, { saved: "وضعیت پرداخت به‌روزرسانی شد" });
}

/* --------------------------------- Inquiries -------------------------------- */

export async function updateInquiry(formData: FormData) {
  await guard();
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

  revalidatePath("/admin/manufacturing");
  revalidatePath("/admin/inquiries");
  backTo(returnTo, { saved: "درخواست به‌روزرسانی شد" });
}
