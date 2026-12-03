import test from "node:test";
import assert from "node:assert/strict";
import { createOrderFromCart } from "@/lib/checkout-core";
import { changeOrderStatus, OrderTransitionError } from "@/lib/order-service";
import { testDb, resetDatabase, createProductFixture, customer, shipping } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

async function placeOrder(stock = 2, quantity = 2) {
  const fixture = await createProductFixture({ stock });
  const order = await createOrderFromCart({
    lines: [{ variantId: fixture.first.id, quantity }],
    customer,
    shipping,
    actor: null,
  });
  return { ...fixture, order };
}

test("cancellation restores stock exactly once", async () => {
  const { first, order } = await placeOrder(3, 2);

  const changed = await changeOrderStatus({ orderId: order.id, status: "CANCELLED", actor: null });
  assert.equal(changed.changed, true);
  assert.equal(changed.stockRestored, true);

  let variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 3);

  const again = await changeOrderStatus({ orderId: order.id, status: "CANCELLED", actor: null });
  assert.equal(again.changed, false);

  variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 3);

  const restorations = await testDb.inventoryMovement.count({
    where: { orderId: order.id, type: "ORDER_RESTORATION" },
  });
  assert.equal(restorations, 1);
});

test("two concurrent cancellations cannot restore stock twice", async () => {
  const { first, order } = await placeOrder(1, 1);

  const cancel = () =>
    changeOrderStatus({ orderId: order.id, status: "CANCELLED", actor: null }).catch((error) => {
      assert.ok(error instanceof OrderTransitionError);
      return null;
    });

  await Promise.all([cancel(), cancel()]);

  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 1);
  const restorations = await testDb.inventoryMovement.count({
    where: { orderId: order.id, type: "ORDER_RESTORATION" },
  });
  assert.equal(restorations, 1);
});

test("invalid status transition is refused", async () => {
  const { order } = await placeOrder(2, 1);

  await assert.rejects(
    changeOrderStatus({ orderId: order.id, status: "SHIPPED", actor: null }),
    OrderTransitionError,
  );

  const stored = await testDb.order.findUniqueOrThrow({ where: { id: order.id } });
  assert.equal(stored.status, "PENDING");
});

test("payment status can change independently of fulfilment status", async () => {
  const { order } = await placeOrder(2, 1);

  await testDb.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID" } });
  const paid = await testDb.order.findUniqueOrThrow({ where: { id: order.id } });
  assert.equal(paid.paymentStatus, "PAID");
  assert.equal(paid.status, "PENDING");

  const changed = await changeOrderStatus({ orderId: order.id, status: "CONFIRMED", actor: null });
  assert.equal(changed.changed, true);
  const confirmed = await testDb.order.findUniqueOrThrow({ where: { id: order.id } });
  assert.equal(confirmed.status, "CONFIRMED");
  assert.equal(confirmed.paymentStatus, "PAID");
});

test("shipped orders cannot be cancelled, only returned", async () => {
  const { first, order } = await placeOrder(3, 1);
  await changeOrderStatus({ orderId: order.id, status: "CONFIRMED", actor: null });
  await changeOrderStatus({ orderId: order.id, status: "SHIPPED", actor: null });

  await assert.rejects(
    changeOrderStatus({ orderId: order.id, status: "CANCELLED", actor: null }),
    OrderTransitionError,
  );

  const returned = await changeOrderStatus({ orderId: order.id, status: "RETURNED", actor: null });
  assert.equal(returned.stockRestored, true);
  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 3);
});
