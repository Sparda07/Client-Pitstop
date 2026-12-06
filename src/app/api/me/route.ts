import type { NextRequest } from "next/server";
import { json } from "@/lib/http";
import { currentMe } from "@/modules/auth/guard";

// The logged-in team member: { id, user, role, name }.
export async function GET(req: NextRequest) {
  const me = await currentMe(req);
  return me ? json(me) : json({ error: "Please log in" }, 401);
}
