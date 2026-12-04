import { json, requireUser } from "@/lib/auth";
import { db, syncVariants } from "@/lib/db";
import { productFields, variantList } from "@/lib/validate";
import { getEnv } from "@/lib/cf";

// delete a photo from R2 if no product uses it any more
async function dropPhoto(url, exceptId) {
  const m = /^\/img\/([\w.-]+)$/.exec(url || "");
  if (!m) return;
  const used = await (await db()).prepare("SELECT COUNT(*) c FROM products WHERE img=? AND id!=?").bind(url, exceptId).first("c");
  if (!used) await (await getEnv()).PHOTOS.delete(m[1]);
}

export async function PUT(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const d = await db();
  const old = await d.prepare("SELECT img FROM products WHERE id=?").bind(id).first("img");
  const b = await req.json();
  const f = productFields(b);
  await d.prepare("UPDATE products SET name=?,category=?,price=?,qty=?,img=?,description=?,cost=? WHERE id=?").bind(...f, id).run();
  if (Array.isArray(b.variants)) await syncVariants(d, Number(id), variantList(b.variants)); // only when the form sent them
  if (old && old !== f[4]) await dropPhoto(old, id).catch(() => {});
  return json({ ok: true });
}

export async function DELETE(req, { params }) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { id } = await params;
  const d = await db();
  const old = await d.prepare("SELECT img FROM products WHERE id=?").bind(id).first("img");
  await d.batch([d.prepare("DELETE FROM variants WHERE product_id=?").bind(id), d.prepare("DELETE FROM products WHERE id=?").bind(id)]);
  if (old) await dropPhoto(old, id).catch(() => {});
  return json({ ok: true });
}
