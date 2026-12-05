// Pure profit maths for the Overview tab (no database here, so it is easy to test).
import { toDhaka } from "@/lib/dates";
import type { OrderItem } from "@/modules/orders/types";
import { TAKES_STOCK } from "@/modules/orders/status";
import type { Overview, SupplierPurchaseRow } from "./types";

export interface OverviewInput {
  range: string;
  orders: { status: string; items: OrderItem[]; created_at: string; delivery: number }[];
  products: { id: number; cost: number; qty: number }[];
  variants: { id: number; productId: number; cost: number | null; qty: number }[];
  purchases: SupplierPurchaseRow[];
}

type CostProduct = { id: number; cost: number };
type CostVariant = { id: number; productId: number; cost: number | null };

/** Unit cost of an order line: the cost saved on the order, else today's option/product cost. */
export function costLookup(products: CostProduct[], variants: CostVariant[]): (i: OrderItem) => number {
  const productCost = new Map(products.map((p) => [p.id, p.cost || 0]));
  const variantCost = new Map(variants.map((v) => [v.id, v.cost ?? productCost.get(v.productId) ?? 0]));
  return (i) => i.cost ?? (i.variantId ? variantCost.get(i.variantId) : productCost.get(i.id)) ?? 0;
}

/** Sales, cost and units of one order's lines. */
export function orderLines(o: { items: OrderItem[] }, cost: (i: OrderItem) => number): { sales: number; cost: number; units: number } {
  let sales = 0, c = 0, units = 0;
  for (const i of o.items) {
    sales += i.price * i.qty;
    c += cost(i) * i.qty;
    units += i.qty;
  }
  return { sales, cost: c, units };
}

export function computeOverview({ range, orders, products, variants, purchases }: OverviewInput): Overview {
  const productCost = new Map(products.map((p) => [p.id, p.cost || 0]));
  const variantCost = new Map(variants.map((v) => [v.id, v.cost ?? productCost.get(v.productId) ?? 0]));
  const costOf = costLookup(products, variants);

  let sales = 0, cogs = 0, delivery = 0, units = 0, sold = 0;
  const status: Record<string, number> = {};
  const byProduct = new Map<string, { name: string; units: number; sales: number; cost: number }>();
  const byMonth = new Map<string, { month: string; sales: number; cost: number }>();

  for (const o of orders) {
    status[o.status] = (status[o.status] || 0) + 1;
    if (!TAKES_STOCK.has(o.status)) continue; // only confirmed/shipped/delivered count as sales
    sold++;
    delivery += o.delivery;
    const mk = toDhaka(o.created_at).toISOString().slice(0, 7);
    const month = byMonth.get(mk) ?? { month: mk, sales: 0, cost: 0 };
    byMonth.set(mk, month);
    for (const i of o.items) {
      // Old orders without a saved cost use today's cost.
      const unitCost = costOf(i);
      const revenue = i.price * i.qty, cost = unitCost * i.qty;
      sales += revenue; cogs += cost; units += i.qty;
      month.sales += revenue; month.cost += cost;
      const key = i.id + "-" + (i.variantId || 0);
      const row = byProduct.get(key) ?? { name: i.name + (i.variant ? " (" + i.variant + ")" : ""), units: 0, sales: 0, cost: 0 };
      byProduct.set(key, row);
      row.units += i.qty; row.sales += revenue; row.cost += cost;
    }
  }

  const withOptions = new Set(variants.map((v) => v.productId));
  const stockValue =
    products.filter((p) => !withOptions.has(p.id)).reduce((s, p) => s + (p.cost || 0) * p.qty, 0) +
    variants.reduce((s, v) => s + (variantCost.get(v.id) || 0) * v.qty, 0);

  const profit = sales - cogs;
  return {
    range, sales, cogs, delivery, profit, margin: sales ? Math.round((profit / sales) * 1000) / 10 : 0, units, orders: sold, status, stockValue,
    purchases: { total: purchases.reduce((s, x) => s + x.total, 0), paid: purchases.reduce((s, x) => s + x.paid, 0), bySupplier: purchases },
    byProduct: [...byProduct.values()].map((x) => ({ ...x, profit: x.sales - x.cost })).sort((a, b) => b.profit - a.profit),
    byMonth: [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month)).slice(-12).map((x) => ({ ...x, profit: x.sales - x.cost })),
  };
}
