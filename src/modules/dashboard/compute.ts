// Dashboard maths (no database here, so it is easy to test). Sales rules match the Overview/Reports.
import { addDays, daysBetween, formatShort } from "@/lib/calendar";
import { dhakaDate } from "@/lib/dates";
import { LOW_STOCK_AT } from "@/lib/format";
import type { Booking } from "@/modules/bookings/types";
import { TAKES_STOCK } from "@/modules/orders/status";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/modules/orders/types";
import { costLookup, orderLines } from "@/modules/overview/compute";
import type { ChartPoint, Dashboard, Kpi, OrderLite } from "./types";

export interface DashboardInput {
  from: string;
  to: string;
  /** Dhaka date today */
  today: string;
  /** orders from the start of the previous period up to `to` */
  orders: Order[];
  /** all pending orders, oldest first */
  pending: Order[];
  /** newest orders */
  recent: Order[];
  products: { id: number; name: string; cost: number; qty: number }[];
  variants: { id: number; productId: number; label: string; cost: number | null; qty: number }[];
  purchases: { total: number; paid: number };
  /** bookings that are new or confirmed */
  bookings: Booking[];
  bikes: { status: string }[];
}

const lite = (o: Order): OrderLite => ({ id: o.id, orderNo: o.orderNo, name: o.name, total: o.total, status: o.status, pay: o.pay, trx: o.trx, created_at: o.created_at });

export function computeDashboard(i: DashboardInput): Dashboard {
  const span = daysBetween(i.from, i.to) + 1;
  const prevFrom = addDays(i.from, -span);
  const bucket: Dashboard["bucket"] = span <= 92 ? "day" : "week";
  const size = bucket === "day" ? 1 : 7;
  const chart: ChartPoint[] = Array.from({ length: Math.ceil(span / size) }, (_, k) => ({
    label: (bucket === "week" ? "w/c " : "") + formatShort(addDays(i.from, k * size)),
    sales: 0, profit: 0, orders: 0,
  }));

  const cost = costLookup(i.products, i.variants);
  const status = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  const now = { sales: 0, profit: 0, orders: 0 }, prev = { sales: 0, profit: 0, orders: 0 };
  const top = new Map<string, { name: string; units: number; sales: number; profit: number }>();

  for (const o of i.orders) {
    const day = dhakaDate(o.created_at);
    const inRange = day >= i.from && day <= i.to;
    const inPrev = day >= prevFrom && day < i.from;
    if (inRange) status[o.status] = (status[o.status] || 0) + 1;
    if (!TAKES_STOCK.has(o.status) || (!inRange && !inPrev)) continue;
    const l = orderLines(o, cost);
    const into = inRange ? now : prev;
    into.sales += l.sales;
    into.profit += l.sales - l.cost;
    into.orders++;
    if (!inRange) continue;
    const point = chart[Math.floor(daysBetween(i.from, day) / size)];
    point.sales += l.sales;
    point.profit += l.sales - l.cost;
    point.orders++;
    for (const it of o.items) {
      const key = it.id + "-" + (it.variantId || 0);
      const row = top.get(key) ?? { name: it.name + (it.variant ? ` (${it.variant})` : ""), units: 0, sales: 0, profit: 0 };
      top.set(key, row);
      row.units += it.qty;
      row.sales += it.price * it.qty;
      row.profit += (it.price - cost(it)) * it.qty;
    }
  }

  const hasPrev = prev.orders > 0;
  const avg = (s: number, n: number) => (n ? Math.round(s / n) : 0);
  const kpi = (value: number, p: number, series: number[]): Kpi => ({ value, prev: hasPrev ? p : null, series });

  const withOptions = new Set(i.variants.map((v) => v.productId));
  const nameOf = new Map(i.products.map((p) => [p.id, p.name]));
  const lowStock = [
    ...i.products.filter((p) => !withOptions.has(p.id) && p.qty <= LOW_STOCK_AT).map((p) => ({ productId: p.id, name: p.name, qty: p.qty })),
    ...i.variants.filter((v) => v.qty <= LOW_STOCK_AT).map((v) => ({ productId: v.productId, name: `${nameOf.get(v.productId) ?? "Product"}${v.label ? ` (${v.label})` : ""}`, qty: v.qty })),
  ]
    .sort((a, b) => a.qty - b.qty || a.name.localeCompare(b.name))
    .slice(0, 8);
  const stockValue =
    i.products.filter((p) => !withOptions.has(p.id)).reduce((s, p) => s + (p.cost || 0) * Math.max(0, p.qty), 0) +
    i.variants.reduce((s, v) => s + (v.cost ?? i.products.find((p) => p.id === v.productId)?.cost ?? 0) * Math.max(0, v.qty), 0);

  const lastDay = addDays(i.today, 6);
  const upcomingBookings = i.bookings
    .filter((b) => (b.status === "new" || b.status === "confirmed") && (b.date === "" || (b.date >= i.today && b.date <= lastDay)))
    .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999") || a.id - b.id)
    .slice(0, 8);

  return {
    from: i.from, to: i.to, bucket, chart, status,
    kpis: {
      sales: kpi(now.sales, prev.sales, chart.map((c) => c.sales)),
      orders: kpi(now.orders, prev.orders, chart.map((c) => c.orders)),
      profit: kpi(now.profit, prev.profit, chart.map((c) => c.profit)),
      avgOrder: kpi(avg(now.sales, now.orders), avg(prev.sales, prev.orders), chart.map((c) => avg(c.sales, c.orders))),
    },
    topProducts: [...top.values()].sort((a, b) => b.sales - a.sales).slice(0, 5),
    pending: i.pending.slice(0, 8).map(lite),
    recentOrders: i.recent.slice(0, 6).map(lite),
    lowStock,
    newBookings: i.bookings.filter((b) => b.status === "new").length,
    upcomingBookings,
    money: { stockValue, owedToSuppliers: i.purchases.total - i.purchases.paid, bikesListed: i.bikes.filter((b) => b.status === "available").length, bikesSold: i.bikes.filter((b) => b.status === "sold").length },
  };
}
