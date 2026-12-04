import type { NextRequest } from "next/server";
import { json } from "@/lib/http";
import { currentUser } from "@/modules/auth/guard";

export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  return user ? json({ user }) : json({ error: "Please log in" }, 401);
}
