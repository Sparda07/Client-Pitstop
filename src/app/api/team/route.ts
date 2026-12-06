import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireSuper } from "@/modules/auth/guard";
import { addMember, listTeam } from "@/modules/staff/service";
import { parseNewMember } from "@/modules/staff/validation";

// Super admin: the whole team.
export async function GET(req: NextRequest) {
  const auth = await requireSuper(req);
  if (auth.error) return auth.error;
  return json(await listTeam());
}

// Super admin: add an admin (or another super admin).
export async function POST(req: NextRequest) {
  const auth = await requireSuper(req);
  if (auth.error) return auth.error;
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  return handle(async () => json(await addMember(parseNewMember(b)), 201));
}
