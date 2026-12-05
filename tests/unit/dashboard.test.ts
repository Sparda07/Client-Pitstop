import { describe, expect, test } from "vitest";
import { dhakaDayStartUtc } from "@/lib/dates";
import { daysBetween } from "@/lib/calendar";
import { computeDashboard, type DashboardInput } from "@/modules/dashboard/compute";
import type { Order } from "@/modules/orders/types";

let n = 0;
const order = (status: Order["status"], price: number, cost: number, created_at: string, extra: Partial<Order> = {}): Order => ({
  id: ++n, orderNo: "PS-" + (1000 + n), name: "C" + n, phone: "0171111111" + n, email: "", area: "dhaka", district: "Mirpur", address: "A", note: "",
  items: [{ id: 1, variantId: 0, name: "Oil", variant: "", price, cost, qty: 1 }], delivery: 60, total: price + 60, pay: "cod", trx: "", status, created_at, ...extra,
});

const pendingOne = order("pending", 300, 100, "2026-12-03 06:00:00");
const base: DashboardInput = {
  from: "2026-12-01", to: "2026-12-07", today: "2026-12-07",
  orders: [
    order("delivered", 1000, 600, "2026-12-02 06:00:00"),
    order("shipped", 500, 200, "2026-12-06 06:00:00"),
    pendingOne,
    order("delivered", 750, 400, "2026-11-28 06:00:00"), // previous period
  ],
  pending: [pendingOne], recent: [pendingOne],
  products: [{ id: 1, name: "Oil", cost: 100, qty: 2 }, { id: 2, name: "Helmet", cost: 4000, qty: 9 }],
  variants: [{ id: 7, productId: 2, label: "Red · L", cost: null, qty: 0 }],
  purchases: { total: 5000, paid: 3000 },
  bookings: [
    { id: 1, name: "A", phone: "017", email: "", bike: "R15", service: "Wash", date: "2026-12-09", details: "", status: "new", created_at: "2026-12-05 10:00:00" },
    { id: 2, name: "B", phone: "017", email: "", bike: "R15", service: "Wash", date: "", details: "", status: "confirmed", created_at: "2026-12-05 10:00:00" },
    { id: 3, name: "C", phone: "017", email: "", bike: "R15", service: "Wash", date: "2026-12-30", details: "", status: "new", created_at: "2026-12-05 10:00:00" },
  ],
  bikes: [{ status: "available" }, { status: "sold" }, { status: "hidden" }],
};

describe("computeDashboard", () => {
  const d = computeDashboard(base);
  test("KPIs with the previous period", () => {
    expect(d.kpis.sales).toMatchObject({ value: 1500, prev: 750 });
    expect(d.kpis.orders).toMatchObject({ value: 2, prev: 1 });
    expect(d.kpis.profit.value).toBe(700);
    expect(d.kpis.avgOrder.value).toBe(750);
  });
  test("daily chart for a week", () => {
    expect(d.bucket).toBe("day");
    expect(d.chart).toHaveLength(7);
    expect(d.chart[0].label).toBe("1 Dec");
    expect(d.chart[1]).toMatchObject({ sales: 1000, profit: 400, orders: 1 });
    expect(d.kpis.sales.series).toHaveLength(7);
  });
  test("status counts every order in the range", () => {
    expect(d.status).toEqual({ pending: 1, confirmed: 0, shipped: 1, delivered: 1, cancelled: 0 });
  });
  test("lists", () => {
    expect(d.pending[0].orderNo).toBe(pendingOne.orderNo);
    expect(d.lowStock.map((s) => s.name)).toEqual(["Helmet (Red · L)", "Oil"]);
    expect(d.newBookings).toBe(2);
    expect(d.upcomingBookings.map((b) => b.id)).toEqual([1, 2]);
    expect(d.topProducts[0]).toMatchObject({ name: "Oil", units: 2, sales: 1500, profit: 700 });
    expect(d.money).toEqual({ stockValue: 2 * 100 + 0, owedToSuppliers: 2000, bikesListed: 1, bikesSold: 1 });
  });
  test("weekly buckets for long ranges", () => {
    const w = computeDashboard({ ...base, from: "2026-08-01", to: "2026-11-28" });
    expect(w.bucket).toBe("week");
    expect(w.chart[0].label).toBe("w/c 1 Aug");
  });
  test("an empty shop has zeros and no NaN", () => {
    const e = computeDashboard({ ...base, orders: [], pending: [], recent: [], products: [], variants: [], bookings: [], bikes: [], purchases: { total: 0, paid: 0 } });
    expect(e.kpis.sales).toMatchObject({ value: 0, prev: null });
    expect(e.kpis.avgOrder.value).toBe(0);
    expect(JSON.stringify(e)).not.toMatch(/NaN|Infinity/);
  });
});

describe("date helpers", () => {
  test("Dhaka midnight in UTC", () => {
    expect(dhakaDayStartUtc("2026-12-05")).toBe("2026-12-04 18:00:00");
  });
  test("daysBetween", () => {
    expect(daysBetween("2026-12-01", "2026-12-07")).toBe(6);
  });
});
