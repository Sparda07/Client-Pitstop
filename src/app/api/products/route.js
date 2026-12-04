import { json, requireUser } from "@/lib/auth";
import { db, listProducts, syncVariants } from "@/lib/db";
import { productFields, variantList } from "@/lib/validate";

// Public list (no cost). Admin passes ?full=1 to also get cost prices.
export async function GET(req) {
  if (new URL(req.url).searchParams.get("full")) {
    const a = await requireUser(req); if (a.error) return a.error;
    return json(await listProducts({ withCost: true }));
  }
  return json(await listProducts());
}
export async function POST(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const b = await req.json();
  const d = await db();
  const r = await d.prepare("INSERT INTO products (name,category,price,qty,img,description,cost) VALUES (?,?,?,?,?,?,?)").bind(...productFields(b)).run();
  await syncVariants(d, r.meta.last_row_id, variantList(b.variants));
  return json({ id: r.meta.last_row_id });
}
