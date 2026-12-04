import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { rangeBounds, toDhaka } from "@/lib/dates";

const TAKES = new Set(["confirmed", "shipped", "delivered"]); // orders that count as sales

export async function GET(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const range = new URL(req.url).searchParams.get("range") || "all";
  const { fromUtc, fromDate } = rangeBounds(range);
  const d = await db();

  const orders = (await d.prepare(`SELECT * FROM orders ${fromUtc ? "WHERE created_at>=?" : ""} ORDER BY id`).bind(...(fromUtc ? [fromUtc] : [])).all()).results;
  const prods = (await d.prepare("SELECT id,cost,qty FROM products").all()).results;
  const vars = await d.prepare("SELECT id,product_id,cost,qty FROM variants").all().then((r) => r.results).catch(() => []);
  const pcost = new Map(prods.map((p) => [p.id, p.cost || 0])), vcost = new Map(vars.map((v) => [v.id, v.cost ?? pcost.get(v.product_id) ?? 0]));

  let sales = 0, cogs = 0, delivery = 0, units = 0, sold = 0;
  const status = {}, prod = new Map(), month = new Map();
  for (const o of orders) {
    status[o.status] = (status[o.status] || 0) + 1;
    if (!TAKES.has(o.status)) continue;
    sold++; delivery += o.delivery;
    const mk = toDhaka(o.created_at).toISOString().slice(0, 7);
    const m = month.get(mk) || { month: mk, sales: 0, cost: 0 }; month.set(mk, m);
    for (const i of JSON.parse(o.items || "[]")) {
      const cost = i.cost ?? (i.variantId ? vcost.get(i.variantId) : pcost.get(i.id)) ?? 0; // old orders without a saved cost use today's cost
      const rev = i.price * i.qty, c = cost * i.qty;
      sales += rev; cogs += c; units += i.qty; m.sales += rev; m.cost += c;
      const k = i.id + "-" + (i.variantId || 0);
      const r = prod.get(k) || { name: i.name + (i.variant ? " (" + i.variant + ")" : ""), units: 0, sales: 0, cost: 0 }; prod.set(k, r);
      r.units += i.qty; r.sales += rev; r.cost += c;
    }
  }

  const pur = (await d.prepare(
    `SELECT p.supplier_id id, COALESCE(s.name,'(deleted)') name, COUNT(*) purchases, SUM(p.total) total, SUM(p.paid) paid
     FROM purchases p LEFT JOIN suppliers s ON s.id=p.supplier_id ${fromDate ? "WHERE p.date>=?" : ""} GROUP BY p.supplier_id ORDER BY total DESC`)
    .bind(...(fromDate ? [fromDate] : [])).all().then((r) => r.results).catch(() => []));

  const withVar = new Set(vars.map((v) => v.product_id));
  const stockValue = prods.filter((p) => !withVar.has(p.id)).reduce((s, p) => s + (p.cost || 0) * p.qty, 0) + vars.reduce((s, v) => s + (vcost.get(v.id) || 0) * v.qty, 0);

  const profit = sales - cogs;
  return json({
    range, sales, cogs, delivery, profit, margin: sales ? Math.round((profit / sales) * 1000) / 10 : 0, units, orders: sold, status, stockValue,
    purchases: { total: pur.reduce((s, x) => s + x.total, 0), paid: pur.reduce((s, x) => s + x.paid, 0), bySupplier: pur },
    byProduct: [...prod.values()].map((x) => ({ ...x, profit: x.sales - x.cost })).sort((x, y) => y.profit - x.profit),
    byMonth: [...month.values()].sort((x, y) => x.month.localeCompare(y.month)).slice(-12).map((x) => ({ ...x, profit: x.sales - x.cost })),
  });
}
