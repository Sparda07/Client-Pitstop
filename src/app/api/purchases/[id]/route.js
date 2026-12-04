import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { clean } from "@/lib/validate";

// Edit the payment / note of a purchase (what you paid the supplier so far)
export async function PUT(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const d = await db();
  const total = await d.prepare("SELECT total FROM purchases WHERE id=?").bind(id).first("total");
  if (total == null) return json({ error: "Purchase not found" }, 404);
  const paid = Math.min(total, Math.max(0, Math.round(Number(b.paid) || 0)));
  await d.prepare("UPDATE purchases SET paid=?, note=? WHERE id=?").bind(paid, clean(b.note, 300), id).run();
  return json({ ok: true });
}

// Delete a purchase. If it added stock, that stock is taken back out (never below 0).
export async function DELETE(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const d = await db();
  const p = await d.prepare("SELECT items, stocked FROM purchases WHERE id=?").bind(id).first();
  if (!p) return json({ error: "Purchase not found" }, 404);
  const ops = [];
  if (p.stocked) for (const i of JSON.parse(p.items || "[]")) {
    ops.push(i.variantId
      ? d.prepare("UPDATE variants SET qty=MAX(0,qty-?) WHERE id=?").bind(i.qty, i.variantId)
      : d.prepare("UPDATE products SET qty=MAX(0,qty-?) WHERE id=?").bind(i.qty, i.productId));
  }
  ops.push(d.prepare("DELETE FROM purchases WHERE id=?").bind(id));
  await d.batch(ops);
  return json({ ok: true });
}
