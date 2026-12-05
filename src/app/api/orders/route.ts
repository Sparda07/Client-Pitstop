import type { NextRequest } from "next/server";
import { getDb } from "@/db/client";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { listOrders } from "@/modules/orders/repository";
import { placeOrder } from "@/modules/orders/service";

// Admin: newest 300 orders.
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json(await listOrders(await getDb(), 300));
}

// Public: place an order from the checkout.
export async function POST(req: Request) {
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  return handle(async () => json(await placeOrder(b, new URL(req.url).origin)));
}
