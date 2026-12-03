import { db } from "@/lib/db";
import { applyStockChange } from "@/lib/inventory";
import { canTransitionOrder, restoresStock, type OrderStatus } from "@/lib/order-status";

export class OrderTransitionError extends Error {}

/**
 * Changes fulfilment status with a compare-and-set on the previous status and
 * restores stock exactly once (guarded by `stockRestoredAt`). Concurrent or
 * repeated requests cannot add stock twice.
 */
export async function changeOrderStatus(input: {
  orderId: string;
  status: OrderStatus;
  actor: { id: string; email: string } | null;
}) {
  const order = await db.order.findUnique({ where: { id: input.orderId }, include: { items: true } });
  if (!order) throw new OrderTransitionError("سفارش پیدا نشد");

  if (order.status === input.status) {
    return { changed: false, stockRestored: false };
  }
  if (!canTransitionOrder(order.status, input.status)) {
    throw new OrderTransitionError(`تغییر وضعیت از «${order.status}» به «${input.status}» مجاز نیست`);
  }

  const result = await db.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: { status: input.status },
    });
    if (claimed.count === 0) throw new OrderTransitionError("وضعیت سفارش هم‌زمان تغییر کرده است؛ دوباره تلاش کنید.");

    let restored = false;
    if (restoresStock(input.status) && !order.stockRestoredAt) {
      for (const item of order.items) {
        if (!item.variantId) continue;
        await applyStockChange(tx, {
          variantId: item.variantId,
          type: input.status === "RETURNED" ? "CUSTOMER_RETURN" : "ORDER_RESTORATION",
          quantity: item.quantity,
          reason: input.status === "RETURNED" ? "مرجوعی مشتری" : "لغو سفارش",
          orderId: order.id,
          actorId: input.actor?.id ?? null,
          actorLabel: input.actor?.email ?? "system",
        });
      }
      await tx.order.update({ where: { id: order.id }, data: { stockRestoredAt: new Date() } });
      restored = true;
    }

    return { changed: true, stockRestored: restored };
  });

  return result;
}
