import { db } from "@/lib/db";
import { lockVariantStock, recordMovement } from "@/lib/inventory";
import { orderNumber } from "@/lib/utils";

export class CheckoutError extends Error {}

export type CheckoutLine = { variantId: string; quantity: number };

export type CheckoutCustomer = {
  customerName: string;
  email: string;
  phone: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
  notes?: string;
};

export type ShippingConfig = { freeShippingThresholdToman: number; shippingFlatRateToman: number };

export type CheckoutActor = { id: string; email: string } | null;

/**
 * Creates an order atomically:
 * - re-reads every price from the database (never trusts the client/cookie),
 * - locks each variant row (`SELECT … FOR UPDATE`) in a stable order,
 * - decrements stock and writes the inventory ledger in the same transaction,
 * - rolls everything back when any line is unavailable.
 */
export async function createOrderFromCart(input: {
  lines: CheckoutLine[];
  customer: CheckoutCustomer;
  shipping: ShippingConfig;
  actor: CheckoutActor;
  userId?: string | null;
}) {
  if (input.lines.length === 0) throw new CheckoutError("سبد خرید خالی است.");

  const requested = [...input.lines].sort((a, b) => a.variantId.localeCompare(b.variantId));

  return db.$transaction(async (tx) => {
    let subtotalToman = 0;
    const lines: {
      productId: string;
      variantId: string;
      name: string;
      size: string;
      color: string;
      sku: string;
      unitPriceToman: number;
      quantity: number;
      lineTotalToman: number;
    }[] = [];
    const deductions: { variantId: string; quantity: number; stockBefore: number; stockAfter: number }[] = [];

    for (const item of requested) {
      const quantity = Math.min(10, Math.max(1, Math.floor(item.quantity)));
      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        include: { product: { select: { id: true, name: true, priceToman: true, status: true } } },
      });
      if (!variant || !variant.isActive || variant.product.status !== "ACTIVE") {
        throw new CheckoutError("یکی از قطعه‌های سبد دیگر در دسترس نیست. لطفاً سبد را بازبینی کنید.");
      }

      const unitPriceToman = variant.product.priceToman + variant.priceDeltaToman;
      if (!Number.isSafeInteger(unitPriceToman) || unitPriceToman < 0) {
        throw new CheckoutError("قیمت یکی از قطعه‌ها نامعتبر است.");
      }

      const locked = await lockVariantStock(tx, variant.id);
      if (!locked) throw new CheckoutError("یکی از قطعه‌های سبد دیگر در دسترس نیست.");
      if (locked.stock < quantity) {
        throw new CheckoutError(`${variant.product.name} (سایز ${variant.size}) موجودی کافی ندارد.`);
      }

      const stockAfter = locked.stock - quantity;
      await tx.productVariant.update({ where: { id: variant.id }, data: { stock: stockAfter } });

      lines.push({
        productId: variant.product.id,
        variantId: variant.id,
        name: variant.product.name,
        size: variant.size,
        color: variant.color,
        sku: variant.sku,
        unitPriceToman,
        quantity,
        lineTotalToman: unitPriceToman * quantity,
      });
      subtotalToman += unitPriceToman * quantity;
      deductions.push({ variantId: variant.id, quantity, stockBefore: locked.stock, stockAfter });
    }

    const shippingToman =
      subtotalToman >= input.shipping.freeShippingThresholdToman ? 0 : input.shipping.shippingFlatRateToman;
    const totalToman = subtotalToman + shippingToman;

    const created = await tx.order.create({
      data: {
        orderNumber: orderNumber(),
        userId: input.userId ?? null,
        ...input.customer,
        subtotalToman,
        shippingToman,
        totalToman,
        currency: "IRT",
        status: "PENDING",
        paymentStatus: "UNPAID",
        channel: "RETAIL",
        items: { create: lines },
      },
    });

    for (const deduction of deductions) {
      await recordMovement(tx, {
        variantId: deduction.variantId,
        type: "ORDER_DEDUCTION",
        quantity: -deduction.quantity,
        stockBefore: deduction.stockBefore,
        stockAfter: deduction.stockAfter,
        reason: "ثبت سفارش فروشگاه",
        orderId: created.id,
        actorId: input.actor?.id ?? null,
        actorLabel: input.actor ? `user:${input.actor.email}` : "checkout:guest",
      });
    }

    return created;
  });
}
