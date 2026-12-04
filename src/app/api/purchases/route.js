import { json, requireUser } from "@/lib/auth";
import { db, variantLabel } from "@/lib/db";
import { clean } from "@/lib/validate";
import { todayDhaka } from "@/lib/dates";

export const mapPurchase = (r) => ({ id: r.id, ref: r.ref, supplierId: r.supplier_id, supplier: r.supplier_name || "(deleted)", date: r.date, items: JSON.parse(r.items || "[]"), total: r.total, paid: r.paid, note: r.note, stocked: !!r.stocked });

export async function GET(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { results } = await (await db()).prepare(
    "SELECT p.*, s.name supplier_name FROM purchases p LEFT JOIN suppliers s ON s.id=p.supplier_id ORDER BY p.date DESC, p.id DESC LIMIT 1000").all();
  return json(results.map(mapPurchase));
}

// New purchase from a supplier. If addStock is on, stock goes up and the item's cost becomes this purchase cost.
export async function POST(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const b = await req.json().catch(() => ({}));
  const d = await db();
  const sup = await d.prepare("SELECT id FROM suppliers WHERE id=?").bind(Number(b.supplierId)).first();
  if (!sup) return json({ error: "Choose a supplier" }, 400);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : todayDhaka();
  const lines = (Array.isArray(b.items) ? b.items.slice(0, 60) : []).map((i) => ({ pid: Number(i.productId), vid: Number(i.variantId) || 0, qty: Math.floor(Number(i.qty)), cost: Math.round(Number(i.cost)) }))
    .filter((i) => i.pid > 0 && i.qty > 0 && i.cost >= 0);
  if (!lines.length) return json({ error: "Add at least one item with quantity and cost" }, 400);

  const items = [];
  for (const l of lines) {
    const p = await d.prepare("SELECT id,name FROM products WHERE id=?").bind(l.pid).first();
    if (!p) return json({ error: "A product no longer exists" }, 400);
    let variant = "";
    if (l.vid) {
      const v = await d.prepare("SELECT * FROM variants WHERE id=? AND product_id=?").bind(l.vid, l.pid).first();
      if (!v) return json({ error: "A variant no longer exists" }, 400);
      variant = variantLabel(v);
    }
    items.push({ productId: l.pid, variantId: l.vid, name: p.name, variant, qty: l.qty, cost: l.cost });
  }
  const total = items.reduce((s, i) => s + i.qty * i.cost, 0);
  const paid = Math.min(total, Math.max(0, Math.round(Number(b.paid) || 0)));
  const addStock = b.addStock !== false;

  const ops = [];
  if (addStock) for (const i of items) {
    ops.push(i.variantId
      ? d.prepare("UPDATE variants SET qty=qty+?, cost=? WHERE id=?").bind(i.qty, i.cost, i.variantId)
      : d.prepare("UPDATE products SET qty=qty+?, cost=? WHERE id=?").bind(i.qty, i.cost, i.productId));
  }
  ops.push(d.prepare("INSERT INTO purchases (ref,supplier_id,date,items,total,paid,note,stocked) VALUES ('',?,?,?,?,?,?,?)")
    .bind(sup.id, date, JSON.stringify(items), total, paid, clean(b.note, 300), addStock ? 1 : 0));
  const res = await d.batch(ops);
  const id = res[res.length - 1].meta.last_row_id, ref = "PU-" + (1000 + id);
  await d.prepare("UPDATE purchases SET ref=? WHERE id=?").bind(ref, id).run();
  return json({ id, ref, total });
}
