import { desc, eq } from "drizzle-orm";
import type { Conn } from "@/db/client";
import { purchases, suppliers } from "@/db/schema";
import type { Purchase } from "./types";

/** Newest first (by date, then entry), up to 1000. */
export async function listPurchases(db: Conn): Promise<Purchase[]> {
  const rows = await db
    .select({ p: purchases, supplierName: suppliers.name })
    .from(purchases)
    .leftJoin(suppliers, eq(suppliers.id, purchases.supplierId))
    .orderBy(desc(purchases.date), desc(purchases.id))
    .limit(1000);
  return rows.map(({ p, supplierName }) => ({
    id: p.id, ref: p.ref, supplierId: p.supplierId, supplier: supplierName || "(deleted)", date: p.date,
    items: p.items ?? [], total: p.total, paid: p.paid, note: p.note, stocked: !!p.stocked,
  }));
}
