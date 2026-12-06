import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { getProfile, saveProfile } from "@/modules/staff/service";
import { parseProfile } from "@/modules/staff/validation";

// Any team member: their own profile.
export async function GET(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return handle(async () => json(await getProfile(auth.me)));
}

export async function PUT(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  return handle(async () => json(await saveProfile(auth.me, parseProfile(b))));
}
