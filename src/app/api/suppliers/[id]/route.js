import { json, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { clean } from "@/lib/validate";

export async function PUT(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const b = await req.json();
  const f = [clean(b.name, 120), clean(b.phone, 40), clean(b.email, 120), clean(b.address, 300), clean(b.note, 300)];
  if (!f[0]) return json({ error: "Supplier name is required" }, 400);
  await (await db()).prepare("UPDATE suppliers SET name=?,phone=?,email=?,address=?,note=? WHERE id=?").bind(...f, id).run();
  return json({ ok: true });
}
export async function DELETE(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const d = await db();
  const n = await d.prepare("SELECT COUNT(*) c FROM purchases WHERE supplier_id=?").bind(id).first("c");
  if (n) return json({ error: "This supplier has purchases. Delete those first." }, 409);
  await d.prepare("DELETE FROM suppliers WHERE id=?").bind(id).run();
  return json({ ok: true });
}
