import type { NextRequest } from "next/server";
import { getDb } from "@/db/client";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { listPurchases } from "@/modules/purchases/repository";
import { createPurchase } from "@/modules/purchases/service";

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json(await listPurchases(await getDb()));
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = (await readJson(req)) ?? {};
  return handle(async () => json(await createPurchase(b)));
}
