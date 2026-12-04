import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { deletePurchase, updatePurchasePayment } from "@/modules/purchases/service";

// Edit what was paid to the supplier so far.
export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  const b = (await readJson(req)) ?? {};
  return handle(async () => {
    await updatePurchasePayment(id, b);
    return json({ ok: true });
  });
}

export async function DELETE(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  return handle(async () => {
    await deletePurchase(id);
    return json({ ok: true });
  });
}
