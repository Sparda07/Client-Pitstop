import type { NextRequest } from "next/server";
import { json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { deleteProduct, updateProduct } from "@/modules/products/repository";
import { parseProductInput, parseVariantInputs } from "@/modules/products/validation";

export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  const b = (await readJson(req)) ?? {};
  // Options are only changed when the form sent them (the quick stock buttons don't).
  await updateProduct(id, parseProductInput(b), Array.isArray(b.variants) ? parseVariantInputs(b.variants) : undefined);
  return json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  await deleteProduct(toId((await params).id));
  return json({ ok: true });
}
