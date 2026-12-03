"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCart, writeCartLines } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { checkoutSchema, flattenErrors } from "@/lib/validation";
import type { ActionState } from "@/lib/action-types";

export async function placeOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = checkoutSchema.safeParse({
    customerName: formData.get("customerName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    company: formData.get("company") || undefined,
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2") || undefined,
    city: formData.get("city"),
    region: formData.get("region") || undefined,
    postalCode: formData.get("postalCode") || undefined,
    country: formData.get("country"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", errors: flattenErrors(parsed.error), message: "لطفاً فیلدهای الزامی را کامل کنید." };
  }

  const cart = await getCart();
  if (cart.items.length === 0) {
    return { status: "error", message: "سبد خرید شما خالی است." };
  }

  // Re-check stock at submission time.
  const variants = await db.productVariant.findMany({
    where: { id: { in: cart.items.map((item) => item.variantId) } },
    select: { id: true, stock: true },
  });

  for (const item of cart.items) {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || variant.stock < item.quantity) {
      return {
        status: "error",
        message: `${item.name} (سایز ${item.size}) موجودی کافی ندارد. لطفاً سبد را بازبینی کنید.`,
      };
    }
  }

  const user = await getSessionUser();
  const data = parsed.data;

  const order = await db.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: `HV-${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 900 + 100)}`,
        userId: user?.id ?? null,
        customerName: data.customerName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2,
        city: data.city,
        region: data.region,
        postalCode: data.postalCode,
        country: data.country,
        notes: data.notes,
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        total: cart.total,
        currency: cart.currency,
        status: "PENDING",
        paymentStatus: "UNPAID",
        channel: "RETAIL",
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            name: item.name,
            size: item.size,
            color: item.color,
            sku: null,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          })),
        },
      },
    });

    for (const item of cart.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return created;
  });

  await writeCartLines([]);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect(`/checkout/success/${order.id}`);
}
