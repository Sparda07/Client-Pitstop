import { FALLBACK_PRODUCTS, SERVICES } from "@/config/site";
import type { PublicProduct } from "@/modules/products/types";

/** Products for the shop (sample list if the database can't be reached) and the services you can book. */
export async function loadHomeData(list: () => Promise<PublicProduct[]>) {
  let products: PublicProduct[];
  try {
    products = await list();
  } catch {
    products = FALLBACK_PRODUCTS;
  }
  const bookable = SERVICES.filter((s) => !s.link).map((s) => s.name);
  return { products, bookable };
}
