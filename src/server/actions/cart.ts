"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { readCartLines, writeCartLines } from "@/lib/cart";
import type { ActionState } from "@/lib/action-types";

export async function addToCart(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const variantId = String(formData.get("variantId") ?? "");
  const quantity = Math.max(1, Math.min(10, Number(formData.get("quantity") ?? 1)));

  const variant = await db.productVariant.findFirst({
    where: { id: variantId, isActive: true, product: { status: "ACTIVE" } },
    include: { product: { select: { name: true } } },
  });

  if (!variant) return { status: "error", message: "این گزینه دیگر موجود نیست." };
  if (variant.stock < 1) return { status: "error", message: "این سایز تمام شده است." };

  const lines = await readCartLines();
  const existing = lines.find((line) => line.variantId === variantId);
  const nextQty = Math.min(variant.stock, (existing?.quantity ?? 0) + quantity);

  if (existing) {
    existing.quantity = nextQty;
  } else {
    lines.push({ variantId, quantity: nextQty });
  }

  await writeCartLines(lines);
  revalidatePath("/cart");
  revalidatePath("/");

  return { status: "success", message: `${variant.product.name} به سبد شما افزوده شد.` };
}

export async function updateCartLine(formData: FormData) {
  const variantId = String(formData.get("variantId") ?? "");
  const quantity = Math.max(0, Math.min(10, Number(formData.get("quantity") ?? 0)));
  const lines = await readCartLines();
  const next = lines
    .map((line) => (line.variantId === variantId ? { ...line, quantity } : line))
    .filter((line) => line.quantity > 0);

  await writeCartLines(next);
  revalidatePath("/cart");
  revalidatePath("/checkout");
}

export async function removeCartLine(formData: FormData) {
  const variantId = String(formData.get("variantId") ?? "");
  const lines = await readCartLines();
  await writeCartLines(lines.filter((line) => line.variantId !== variantId));
  revalidatePath("/cart");
  revalidatePath("/checkout");
}
