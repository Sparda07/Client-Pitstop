import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const TAKES_STOCK = new Set(["confirmed", "shipped", "delivered"]); // statuses where the items are out of stock

const stockOp = (d, i, delta) => i.variantId
  ? d.prepare("UPDATE variants SET qty = qty + ? WHERE id=?").bind(delta, i.variantId)
  : d.prepare("UPDATE products SET qty = qty + ? WHERE id=?").bind(delta, i.id);

// Admin: change status. Moving INTO confirmed/shipped/delivered removes items from stock; moving back OUT (e.g. cancelled) puts them back.
export async function PUT(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const { status } = await req.json().catch(() => ({}));
  if (!STATUSES.includes(status)) return json({ error: "Unknown status" }, 400);
  const d = await db();
  const o = await d.prepare("SELECT status, items FROM orders WHERE id=?").bind(id).first();
  if (!o) return json({ error: "Order not found" }, 404);

  const items = JSON.parse(o.items || "[]");
  const was = TAKES_STOCK.has(o.status), will = TAKES_STOCK.has(status);
  const ops = [];
  if (!was && will) {
    for (const i of items) {
      const have = i.variantId
        ? await d.prepare("SELECT qty FROM variants WHERE id=?").bind(i.variantId).first("qty")
        : await d.prepare("SELECT qty FROM products WHERE id=?").bind(i.id).first("qty");
      if (have != null && have < i.qty) return json({ error: `Not enough stock for ${i.name}${i.variant ? " (" + i.variant + ")" : ""} (${have} left)` }, 409);
    }
    for (const i of items) ops.push(stockOp(d, i, -i.qty));
  } else if (was && !will) {
    for (const i of items) ops.push(stockOp(d, i, i.qty));
  }
  ops.push(d.prepare("UPDATE orders SET status=? WHERE id=?").bind(status, id));
  await d.batch(ops);
  return json({ ok: true });
}
