import type { NextRequest } from "next/server";
import { getDb } from "@/db/client";
import { json, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { invoicePdfFor } from "@/modules/invoices/pdf";
import { getOrder } from "@/modules/orders/repository";

// Admin: the order's invoice as a PDF download.
export async function GET(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const o = await getOrder(await getDb(), toId((await params).id));
  if (!o) return json({ error: "Order not found" }, 404);
  const bytes = await invoicePdfFor(o, new URL(req.url).origin);
  return new Response(bytes as BodyInit, {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="Invoice-${o.orderNo}.pdf"`, "Cache-Control": "no-store" },
  });
}
