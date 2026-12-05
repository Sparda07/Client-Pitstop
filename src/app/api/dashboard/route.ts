import type { NextRequest } from "next/server";
import { daysBetween, isIsoDate } from "@/lib/calendar";
import { badRequest, json } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { buildDashboard } from "@/modules/dashboard/service";

// Admin: everything the Dashboard shows for ?from=YYYY-MM-DD&to=YYYY-MM-DD (Dhaka dates).
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const q = req.nextUrl.searchParams;
  const from = q.get("from"), to = q.get("to");
  if (!isIsoDate(from) || !isIsoDate(to) || from > to || daysBetween(from, to) > 3660) return badRequest("Choose a valid date range");
  return json(await buildDashboard(from, to));
}
