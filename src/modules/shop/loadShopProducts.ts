import { FALLBACK_PRODUCTS } from "@/config/site";
import type { PublicProduct } from "@/modules/products/types";

/** Products for the shop, or the sample list from config/site.ts if the database can't be reached. */
export async function loadShopProducts(list: () => Promise<PublicProduct[]>): Promise<PublicProduct[]> {
  try {
    return await list();
  } catch {
    return FALLBACK_PRODUCTS;
  }
}
