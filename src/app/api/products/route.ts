import type { NextRequest } from "next/server";
import { json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { createProduct, listAdminProducts, listProducts } from "@/modules/products/repository";
import { parseProductInput, parseVariantInputs } from "@/modules/products/validation";

// Public list (no cost). The admin passes ?full=1 to also get cost prices.
export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("full")) {
    const auth = await requireUser(req);
    if (auth.error) return auth.error;
    return json(await listAdminProducts());
  }
  return json(await listProducts());
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = (await readJson(req)) ?? {};
  return json({ id: await createProduct(parseProductInput(b), parseVariantInputs(b.variants)) });
}
