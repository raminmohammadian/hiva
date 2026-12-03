import test from "node:test";
import assert from "node:assert/strict";
import { CheckoutError, createOrderFromCart } from "@/lib/checkout-core";
import { testDb, resetDatabase, createProductFixture, customer, shipping } from "./helpers";

test.beforeEach(async () => {
  await resetDatabase();
});

test("successful checkout stores integer toman totals and deducts stock with a ledger row", async () => {
  const { product, first } = await createProductFixture({ stock: 5, priceToman: 1_850_000 });

  const order = await createOrderFromCart({
    lines: [{ variantId: first.id, quantity: 2 }],
    customer,
    shipping,
    actor: null,
  });

  assert.equal(order.subtotalToman, 3_700_000);
  assert.equal(order.shippingToman, 100_000);
  assert.equal(order.totalToman, 3_800_000);
  assert.equal(order.currency, "IRT");
  assert.equal(order.paymentStatus, "UNPAID");
  assert.equal(order.status, "PENDING");

  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 3);

  const movements = await testDb.inventoryMovement.findMany({ where: { orderId: order.id } });
  assert.equal(movements.length, 1);
  assert.equal(movements[0].type, "ORDER_DEDUCTION");
  assert.equal(movements[0].quantity, -2);
  assert.equal(movements[0].stockBefore, 5);
  assert.equal(movements[0].stockAfter, 3);

  const item = await testDb.orderItem.findFirstOrThrow({ where: { orderId: order.id } });
  assert.equal(item.unitPriceToman, product.priceToman);
  assert.equal(item.lineTotalToman, product.priceToman * 2);
});

test("insufficient stock is rejected and nothing is written", async () => {
  const { first } = await createProductFixture({ stock: 1 });

  await assert.rejects(
    createOrderFromCart({
      lines: [{ variantId: first.id, quantity: 3 }],
      customer,
      shipping,
      actor: null,
    }),
    CheckoutError,
  );

  assert.equal(await testDb.order.count(), 0);
  assert.equal(await testDb.inventoryMovement.count(), 0);
  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 1);
});

test("two concurrent purchases cannot oversell the last item", async () => {
  const { first } = await createProductFixture({ stock: 1 });

  const attempt = () =>
    createOrderFromCart({
      lines: [{ variantId: first.id, quantity: 1 }],
      customer,
      shipping,
      actor: null,
    }).then(
      () => "ok" as const,
      (error) => {
        assert.ok(error instanceof CheckoutError);
        return "rejected" as const;
      },
    );

  const results = await Promise.all([attempt(), attempt()]);
  assert.deepEqual(results.sort(), ["ok", "rejected"]);

  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.stock, 0);
  assert.equal(await testDb.order.count(), 1);
  assert.equal(await testDb.inventoryMovement.count(), 1);
});

test("a failing line rolls back stock deducted earlier in the same checkout", async () => {
  const { first, second } = await createProductFixture({ stock: 2, secondStock: 1 });

  await assert.rejects(
    createOrderFromCart({
      lines: [
        { variantId: first.id, quantity: 1 },
        { variantId: second.id, quantity: 5 },
      ],
      customer,
      shipping,
      actor: null,
    }),
    CheckoutError,
  );

  const afterFirst = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  const afterSecond = await testDb.productVariant.findUniqueOrThrow({ where: { id: second.id } });
  assert.equal(afterFirst.stock, 2);
  assert.equal(afterSecond.stock, 1);
  assert.equal(await testDb.order.count(), 0);
  assert.equal(await testDb.inventoryMovement.count(), 0);
});

test("prices come from the database, not from a client-supplied amount", async () => {
  const { product, first } = await createProductFixture({ stock: 5, priceToman: 2_500_000 });
  const variant = await testDb.productVariant.findUniqueOrThrow({ where: { id: first.id } });
  assert.equal(variant.priceDeltaToman, 0);
  const order = await createOrderFromCart({
    lines: [{ variantId: first.id, quantity: 1 }],
    customer,
    shipping,
    actor: null,
  });
  assert.equal(order.subtotalToman, product.priceToman);
  assert.equal(order.totalToman, product.priceToman + shipping.shippingFlatRateToman);
});
