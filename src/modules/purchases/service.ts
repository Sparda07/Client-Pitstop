// Buying stock from suppliers.
import { eq, inArray, sql } from "drizzle-orm";
import { getDb, runBatch } from "@/db/client";
import { products, purchases, suppliers, variants } from "@/db/schema";
import { todayDhaka } from "@/lib/dates";
import { HttpError } from "@/lib/http";
import { clean, toId } from "@/lib/sanitize";
import { variantLabel } from "@/modules/products/helpers";
import type { PurchaseItem } from "./types";

const bad = (message: string) => new HttpError(400, message);
const paidAmount = (v: unknown, total: number) => Math.min(total, Math.max(0, Math.round(Number(v) || 0)));

/** New purchase. If addStock is on (default), stock goes up and each item's cost becomes this purchase's cost. */
export async function createPurchase(b: Record<string, unknown>): Promise<{ id: number; ref: string; total: number }> {
  const db = await getDb();
  const [sup] = await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.id, toId(b.supplierId))).limit(1);
  if (!sup) throw bad("Choose a supplier");
  const date = typeof b.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : todayDhaka();
  const lines = (Array.isArray(b.items) ? (b.items as Record<string, unknown>[]).slice(0, 60) : [])
    .map((i) => ({ pid: toId(i.productId), vid: toId(i.variantId), qty: Math.floor(Number(i.qty)), cost: Math.round(Number(i.cost)) }))
    .filter((i) => i.pid > 0 && i.qty > 0 && i.cost >= 0);
  if (!lines.length) throw bad("Add at least one item with quantity and cost");

  // All products and options of the purchase in two queries (not one per line).
  const pids = [...new Set(lines.map((l) => l.pid))];
  const vids = [...new Set(lines.filter((l) => l.vid).map((l) => l.vid))];
  const productRows = await db.select({ id: products.id, name: products.name }).from(products).where(inArray(products.id, pids));
  const variantRows = vids.length ? await db.select().from(variants).where(inArray(variants.id, vids)) : [];

  const items: PurchaseItem[] = [];
  for (const l of lines) {
    const p = productRows.find((r) => r.id === l.pid);
    if (!p) throw bad("A product no longer exists");
    let variant = "";
    if (l.vid) {
      const v = variantRows.find((r) => r.id === l.vid && r.productId === l.pid);
      if (!v) throw bad("A variant no longer exists");
      variant = variantLabel(v);
    }
    items.push({ productId: l.pid, variantId: l.vid, name: p.name, variant, qty: l.qty, cost: l.cost });
  }
  const total = items.reduce((s, i) => s + i.qty * i.cost, 0);
  const paid = paidAmount(b.paid, total);
  const addStock = b.addStock !== false;

  // Stock changes and the purchase are saved together (all or nothing).
  return db.transaction(async (tx) => {
    if (addStock) {
      for (const i of items) {
        await (i.variantId
          ? tx.update(variants).set({ qty: sql`${variants.qty} + ${i.qty}`, cost: i.cost }).where(eq(variants.id, i.variantId))
          : tx.update(products).set({ qty: sql`${products.qty} + ${i.qty}`, cost: i.cost }).where(eq(products.id, i.productId)));
      }
    }
    const [{ id }] = await tx
      .insert(purchases)
      .values({ ref: "", supplierId: sup.id, date, items, total, paid, note: clean(b.note, 300), stocked: addStock })
      .returning({ id: purchases.id });
    const ref = "PU-" + (1000 + id);
    await tx.update(purchases).set({ ref }).where(eq(purchases.id, id));
    return { id, ref, total };
  });
}

/** Edit what was paid to the supplier so far, and the note. */
export async function updatePurchasePayment(id: number, b: Record<string, unknown>): Promise<void> {
  const db = await getDb();
  const [p] = await db.select({ total: purchases.total }).from(purchases).where(eq(purchases.id, id)).limit(1);
  if (!p) throw new HttpError(404, "Purchase not found");
  await db.update(purchases).set({ paid: paidAmount(b.paid, p.total), note: clean(b.note, 300) }).where(eq(purchases.id, id));
}

/** Deletes a purchase. If it added stock, that stock is taken back out (never below 0). */
export async function deletePurchase(id: number): Promise<void> {
  const db = await getDb();
  const [p] = await db.select({ items: purchases.items, stocked: purchases.stocked }).from(purchases).where(eq(purchases.id, id)).limit(1);
  if (!p) throw new HttpError(404, "Purchase not found");
  await runBatch(db, (tx) => [
    ...(p.stocked ? (p.items ?? []) : []).map((i) =>
      i.variantId
        ? tx.update(variants).set({ qty: sql`greatest(0, ${variants.qty} - ${i.qty})` }).where(eq(variants.id, i.variantId))
        : tx.update(products).set({ qty: sql`greatest(0, ${products.qty} - ${i.qty})` }).where(eq(products.id, i.productId)),
    ),
    tx.delete(purchases).where(eq(purchases.id, id)),
  ]);
}
