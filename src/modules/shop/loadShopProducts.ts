import { cache } from "react";
import { FALLBACK_PRODUCTS } from "@/config/site";
import { listProducts } from "@/modules/products/repository";
import type { PublicProduct } from "@/modules/products/types";

/** Products for the shop, or the sample list from config/site.ts if the database can't be reached. */
export async function loadShopProducts(list: () => Promise<PublicProduct[]>): Promise<PublicProduct[]> {
  try {
    return await list();
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

/** The shop's products for this request. The layout and the page share one database read. */
export const getShopProducts = cache(() => loadShopProducts(listProducts));
