import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { clean } from "@/lib/validate";

export const supplierFields = (b) => [clean(b.name, 120), clean(b.phone, 40), clean(b.email, 120), clean(b.address, 300), clean(b.note, 300)];

export async function GET(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { results } = await (await db()).prepare(
    `SELECT s.*, COUNT(p.id) purchases, COALESCE(SUM(p.total),0) total, COALESCE(SUM(p.paid),0) paid
     FROM suppliers s LEFT JOIN purchases p ON p.supplier_id=s.id GROUP BY s.id ORDER BY s.name COLLATE NOCASE`).all();
  return json(results);
}
export async function POST(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const f = supplierFields(await req.json());
  if (!f[0]) return json({ error: "Supplier name is required" }, 400);
  const r = await (await db()).prepare("INSERT INTO suppliers (name,phone,email,address,note) VALUES (?,?,?,?,?)").bind(...f).run();
  return json({ id: r.meta.last_row_id });
}
