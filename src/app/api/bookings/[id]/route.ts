import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireUser } from "@/modules/auth/guard";
import { setBookingStatus } from "@/modules/bookings/service";

// Admin: change a booking's status (confirming emails the customer).
export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = toId((await params).id);
  const { status } = (await readJson(req)) ?? {};
  return handle(async () => json(await setBookingStatus(id, status)));
}
