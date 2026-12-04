import { describe, expect, test } from "vitest";
import { computeOverview } from "@/modules/overview/compute";
import type { OrderItem } from "@/modules/orders/types";

const order = (status: string, items: OrderItem[], created_at = "2026-11-02 08:00:00", delivery = 60) => ({ status, items, created_at, delivery });

describe("computeOverview", () => {
  const data = computeOverview({
    range: "all",
    orders: [
      order("delivered", [{ id: 1, variantId: 0, name: "Oil", variant: "", price: 1100, cost: 800, qty: 2 }]),
      order("confirmed", [{ id: 2, variantId: 5, name: "Helmet", variant: "Red", price: 6500, qty: 1 }], "2026-12-01 20:00:00"),
      order("cancelled", [{ id: 1, variantId: 0, name: "Oil", variant: "", price: 1100, cost: 800, qty: 9 }]),
      order("pending", []),
    ],
    products: [{ id: 1, cost: 800, qty: 10 }, { id: 2, cost: 4000, qty: 0 }],
    variants: [{ id: 5, productId: 2, cost: null, qty: 3 }],
    purchases: [{ id: 1, name: "Parts", purchases: 2, total: 1000, paid: 400 }],
  });

  test("counts only confirmed/shipped/delivered as sales", () => {
    expect(data.sales).toBe(2200 + 6500);
    expect(data.orders).toBe(2);
    expect(data.units).toBe(3);
    expect(data.delivery).toBe(120);
    expect(data.status).toEqual({ delivered: 1, confirmed: 1, cancelled: 1, pending: 1 });
  });
  test("old items without a saved cost use today's cost (option falls back to product)", () => {
    expect(data.cogs).toBe(1600 + 4000);
    expect(data.profit).toBe(8700 - 5600);
    expect(data.margin).toBe(35.6);
  });
  test("groups by month in Dhaka time", () => {
    expect(data.byMonth.map((m) => m.month)).toEqual(["2026-11", "2026-12"]);
  });
  test("ranks products by profit", () => {
    expect(data.byProduct[0]).toEqual({ name: "Helmet (Red)", units: 1, sales: 6500, cost: 4000, profit: 2500 });
  });
  test("stock value counts options instead of their product", () => {
    expect(data.stockValue).toBe(800 * 10 + 4000 * 3);
  });
  test("purchase totals", () => {
    expect(data.purchases).toEqual({ total: 1000, paid: 400, bySupplier: [{ id: 1, name: "Parts", purchases: 2, total: 1000, paid: 400 }] });
  });
});
