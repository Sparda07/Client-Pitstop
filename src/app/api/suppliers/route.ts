import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { createSupplier, listSuppliers } from "@/modules/suppliers/repository";
import { parseSupplierInput } from "@/modules/suppliers/validation";

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json(await listSuppliers());
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = (await readJson(req)) ?? {};
  return handle(async () => json({ id: await createSupplier(parseSupplierInput(b)) }));
}
