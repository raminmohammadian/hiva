import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export const INVENTORY_MOVEMENT_TYPES = [
  "INITIAL_STOCK",
  "PURCHASE_RECEIPT",
  "MANUAL_INCREASE",
  "MANUAL_DECREASE",
  "ORDER_DEDUCTION",
  "ORDER_RESTORATION",
  "CUSTOMER_RETURN",
  "DAMAGED_GOODS",
  "INVENTORY_CORRECTION",
] as const;

export type InventoryMovementType = (typeof INVENTORY_MOVEMENT_TYPES)[number];

type DbClient = Prisma.TransactionClient | typeof db;

export type MovementInput = {
  variantId: string;
  type: InventoryMovementType;
  /** Signed change: positive adds stock, negative removes it. */
  quantity: number;
  stockBefore: number;
  stockAfter: number;
  reason?: string | null;
  orderId?: string | null;
  actorId?: string | null;
  actorLabel?: string;
  notes?: string | null;
};

/**
 * Locks the variant row for the duration of the transaction and returns its
 * current stock. PostgreSQL row locks make concurrent checkouts serialise on
 * the same variant, so the last unit cannot be sold twice.
 */
export async function lockVariantStock(tx: Prisma.TransactionClient, variantId: string) {
  const rows = await tx.$queryRaw<{ id: string; stock: number }[]>`
    SELECT id, stock FROM "ProductVariant" WHERE id = ${variantId} FOR UPDATE
  `;
  return rows[0] ?? null;
}

export async function recordMovement(tx: DbClient, input: MovementInput) {
  if (input.quantity === 0) return null;
  return tx.inventoryMovement.create({
    data: {
      variantId: input.variantId,
      type: input.type,
      quantity: input.quantity,
      stockBefore: input.stockBefore,
      stockAfter: input.stockAfter,
      reason: input.reason ?? null,
      orderId: input.orderId ?? null,
      actorId: input.actorId ?? null,
      actorLabel: input.actorLabel ?? "system",
      notes: input.notes ?? null,
    },
  });
}

/**
 * Applies a signed stock change under a row lock and writes the ledger entry in
 * the same transaction. This is the only supported way to change stock.
 */
export async function applyStockChange(
  tx: Prisma.TransactionClient,
  input: Omit<MovementInput, "stockBefore" | "stockAfter">,
) {
  const current = await lockVariantStock(tx, input.variantId);
  if (!current) throw new Error("VARIANT_NOT_FOUND");
  const stockAfter = current.stock + input.quantity;
  if (stockAfter < 0) throw new Error("INSUFFICIENT_STOCK");

  await tx.productVariant.update({
    where: { id: input.variantId },
    data: { stock: stockAfter },
  });

  await recordMovement(tx, {
    ...input,
    stockBefore: current.stock,
    stockAfter,
  });

  return { stockBefore: current.stock, stockAfter };
}

/** Sets an absolute stock value and records the difference in the ledger. */
export async function setStock(
  tx: Prisma.TransactionClient,
  input: {
    variantId: string;
    stock: number;
    type: InventoryMovementType;
    reason?: string | null;
    actorId?: string | null;
    actorLabel?: string;
    notes?: string | null;
  },
) {
  const current = await lockVariantStock(tx, input.variantId);
  if (!current) throw new Error("VARIANT_NOT_FOUND");
  const delta = input.stock - current.stock;
  await tx.productVariant.update({ where: { id: input.variantId }, data: { stock: input.stock } });
  await recordMovement(tx, {
    variantId: input.variantId,
    type: input.type,
    quantity: delta,
    stockBefore: current.stock,
    stockAfter: input.stock,
    reason: input.reason ?? null,
    actorId: input.actorId ?? null,
    actorLabel: input.actorLabel,
    notes: input.notes ?? null,
  });
  return { stockBefore: current.stock, stockAfter: input.stock };
}
