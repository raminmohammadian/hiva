import test from "node:test";
import assert from "node:assert/strict";
import { canTransitionOrder, restoresStock, isPaymentStatus, isOrderStatus } from "@/lib/order-status";

test("valid fulfilment transitions", () => {
  assert.equal(canTransitionOrder("PENDING", "CONFIRMED"), true);
  assert.equal(canTransitionOrder("CONFIRMED", "SHIPPED"), true);
  assert.equal(canTransitionOrder("SHIPPED", "COMPLETED"), true);
  assert.equal(canTransitionOrder("SHIPPED", "RETURNED"), true);
});

test("invalid fulfilment transitions are rejected", () => {
  assert.equal(canTransitionOrder("PENDING", "SHIPPED"), false);
  assert.equal(canTransitionOrder("CANCELLED", "PENDING"), false);
  assert.equal(canTransitionOrder("RETURNED", "COMPLETED"), false);
});

test("only cancellation and return restore stock", () => {
  assert.equal(restoresStock("CANCELLED"), true);
  assert.equal(restoresStock("RETURNED"), true);
  assert.equal(restoresStock("COMPLETED"), false);
  assert.equal(restoresStock("SHIPPED"), false);
});

test("payment status is validated independently from order status", () => {
  assert.equal(isPaymentStatus("PAID"), true);
  assert.equal(isPaymentStatus("PARTIALLY_REFUNDED"), true);
  assert.equal(isPaymentStatus("SHIPPED"), false);
  assert.equal(isOrderStatus("SHIPPED"), true);
  assert.equal(isOrderStatus("PAID"), false);
});
