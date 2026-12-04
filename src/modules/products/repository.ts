import { asc, desc, eq } from "drizzle-orm";
import { getDb, runBatch, type Db, type Statement } from "@/db/client";
import { products, variants, type ProductRow, type VariantRow } from "@/db/schema";
import { dropPhotoIfUnused } from "@/modules/media/repository";
import { optionPrice, parsePrice, variantLabel } from "./helpers";
import type { AdminProduct, PublicProduct } from "./types";
import type { ProductInput, VariantInput } from "./validation";

async function loadAll(): Promise<{ rows: ProductRow[]; byProduct: Map<number, VariantRow[]> }> {
  const db = await getDb();
  const [rows, vs] = await Promise.all([
    db.select().from(products).orderBy(desc(products.id)),
    db.select().from(variants).orderBy(asc(variants.id)),
  ]);
  const byProduct = new Map<number, VariantRow[]>();
  for (const v of vs) {
    if (!byProduct.has(v.productId)) byProduct.set(v.productId, []);
    byProduct.get(v.productId)!.push(v);
  }
  return { rows, byProduct };
}

/** Total stock: the sum of the options when the product has options. */
const totalQty = (r: ProductRow, list: VariantRow[]) => (list.length ? list.reduce((s, v) => s + v.qty, 0) : r.qty);

/** Products for the public site. Never includes cost prices. */
export async function listProducts(): Promise<PublicProduct[]> {
  const { rows, byProduct } = await loadAll();
  return rows.map((r) => {
    const list = byProduct.get(r.id) ?? [];
    const price = parsePrice(r.price);
    return {
      id: r.id, name: r.name, category: r.category, qty: totalQty(r, list), img: r.img, desc: r.description, price,
      variants: list.map((v) => ({
        id: v.id, color: v.color, version: v.version, label: variantLabel(v), price: optionPrice(v.price) ?? price, qty: v.qty, img: v.img || "",
      })),
    };
  });
}

/** Products for the admin, with cost prices. */
export async function listAdminProducts(): Promise<AdminProduct[]> {
  const { rows, byProduct } = await loadAll();
  return rows.map((r) => {
    const list = byProduct.get(r.id) ?? [];
    const price = parsePrice(r.price);
    return {
      id: r.id, name: r.name, category: r.category, qty: totalQty(r, list), img: r.img, desc: r.description, price, cost: r.cost || 0,
      variants: list.map((v) => ({
        id: v.id, color: v.color, version: v.version, label: variantLabel(v), price: optionPrice(v.price) ?? price, qty: v.qty, img: v.img || "",
        ownPrice: v.price ?? "", cost: v.cost,
      })),
    };
  });
}

/** Makes the product's options match `list`: updates kept ones, adds new ones, deletes the rest. */
async function syncVariants(db: Db, productId: number, list: VariantInput[]): Promise<void> {
  const existing = (await db.select({ id: variants.id }).from(variants).where(eq(variants.productId, productId))).map((r) => r.id);
  const keep = list.map((v) => v.id).filter(Boolean);
  const ops: Statement[] = existing.filter((id) => !keep.includes(id)).map((id) => db.delete(variants).where(eq(variants.id, id)));
  for (const v of list) {
    const fields = { color: v.color, version: v.version, price: v.price, cost: v.cost, qty: v.qty, img: v.img };
    ops.push(
      v.id && existing.includes(v.id)
        ? db.update(variants).set(fields).where(eq(variants.id, v.id))
        : db.insert(variants).values({ ...fields, productId }),
    );
  }
  await runBatch(db, ops);
}

export async function createProduct(input: ProductInput, options: VariantInput[]): Promise<number> {
  const db = await getDb();
  const [{ id }] = await db.insert(products).values(input).returning({ id: products.id });
  await syncVariants(db, id, options);
  return id;
}

/** `options` undefined = leave the product's options as they are. */
export async function updateProduct(id: number, input: ProductInput, options?: VariantInput[]): Promise<void> {
  const db = await getDb();
  const old = await db.select({ img: products.img }).from(products).where(eq(products.id, id)).get();
  await db.update(products).set(input).where(eq(products.id, id));
  if (options) await syncVariants(db, id, options);
  if (old?.img && old.img !== input.img) await dropPhotoIfUnused(old.img, id).catch(() => {});
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  const old = await db.select({ img: products.img }).from(products).where(eq(products.id, id)).get();
  await runBatch(db, [db.delete(variants).where(eq(variants.productId, id)), db.delete(products).where(eq(products.id, id))]);
  if (old?.img) await dropPhotoIfUnused(old.img, id).catch(() => {});
}
