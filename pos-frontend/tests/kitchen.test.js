import { test } from "node:test";
import assert from "node:assert/strict";
import { canAccessKitchen, isPreparing, isKitchenReady, isKitchenCompleted } from "../src/utils/kitchen.js";

test("only kitchen staff and administrators can open the kitchen", () => {
  for (const role of [undefined, "", "Waiter", "Cashier", "Employee"]) assert.equal(canAccessKitchen(role), false);
  for (const role of ["Chef", "Kitchen", "Admin"]) assert.equal(canAccessKitchen(role), true);
});
test("orders move through separate In Progress, Ready and Completed lists", () => {
  const orders = [{ orderStatus: "In Progress" }, { orderStatus: "Ready" }, { orderStatus: "Completed" }];
  assert.equal(orders.filter(order => isPreparing(order.orderStatus)).length, 1);
  orders[0].orderStatus = "Ready";
  assert.equal(orders.filter(order => isPreparing(order.orderStatus)).length, 0);
  assert.equal(orders.filter(order => isKitchenReady(order.orderStatus)).length, 2);
  assert.equal(isKitchenReady("Completed"), false);
  orders[0].orderStatus = "Completed";
  assert.equal(orders.filter(order => isKitchenReady(order.orderStatus)).length, 1);
  assert.equal(orders.filter(order => isKitchenCompleted(order.orderStatus)).length, 2);
  assert.equal(isKitchenCompleted("Ready"), false);
  for (const value of ["in-progress", "InProgress", "in progress"]) assert.equal(isPreparing(value), true);
});
