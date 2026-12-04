import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { deleteSupplier, updateSupplier } from "@/modules/suppliers/repository";
import { parseSupplierInput } from "@/modules/suppliers/validation";

export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  const b = (await readJson(req)) ?? {};
  return handle(async () => {
    await updateSupplier(id, parseSupplierInput(b));
    return json({ ok: true });
  });
}

export async function DELETE(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  return handle(async () => {
    await deleteSupplier(id);
    return json({ ok: true });
  });
}
