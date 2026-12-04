import type { NextRequest } from "next/server";
import { json } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { listCustomers } from "@/modules/customers/service";

export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return json(await listCustomers());
}
