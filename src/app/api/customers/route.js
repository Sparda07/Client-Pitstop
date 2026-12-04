import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

// Customers are built from orders, grouped by mobile number. Newest order gives the current name/address.
export async function GET(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { results } = await (await db()).prepare("SELECT * FROM orders ORDER BY id DESC").all();
  const map = new Map();
  for (const r of results) {
    const o = { id: r.id, orderNo: r.order_no, name: r.name, phone: r.phone, area: r.area, district: r.district, address: r.address, note: r.note,
      items: JSON.parse(r.items || "[]"), delivery: r.delivery, total: r.total, pay: r.pay, trx: r.trx, status: r.status, created_at: r.created_at };
    let c = map.get(r.phone);
    if (!c) { c = { phone: r.phone, name: r.name, address: r.address, district: r.district, area: r.area, last: r.created_at, first: r.created_at, orders: [], spent: 0, count: 0 }; map.set(r.phone, c); }
    c.orders.push(o); c.first = r.created_at;
    if (r.status !== "cancelled") { c.spent += r.total; c.count++; }
  }
  return json([...map.values()]);
}
