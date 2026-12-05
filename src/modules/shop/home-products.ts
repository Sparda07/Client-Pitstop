import { inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { TAKES_STOCK } from "@/modules/orders/status";
import type { PublicProduct } from "@/modules/products/types";
import { pickHomeProducts, rankBestSellers } from "./best-sellers";

/** Featured products and best sellers for the home page. Never throws: on a database error the lists are just shorter. */
export async function loadHomeProducts(products: PublicProduct[]) {
  let ranked: number[] = [];
  try {
    const db = await getDb();
    const sold = await db.select({ status: orders.status, items: orders.items }).from(orders).where(inArray(orders.status, [...TAKES_STOCK]));
    ranked = rankBestSellers(sold.map((o) => ({ status: o.status, items: o.items ?? [] })));
  } catch {
    // no sales data: best sellers fall back to the newest products
  }
  return pickHomeProducts(products, ranked, 8);
}
