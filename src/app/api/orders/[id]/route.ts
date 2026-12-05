import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { changeOrderStatus } from "@/modules/orders/service";

// Admin: change an order's status (moves stock in or out).
export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  const { status } = (await readJson(req)) ?? {};
  return handle(async () => {
    await changeOrderStatus(id, status, new URL(req.url).origin);
    return json({ ok: true });
  });
}
