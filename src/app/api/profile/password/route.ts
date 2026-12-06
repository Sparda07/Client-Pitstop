import type { NextRequest } from "next/server";
import { handle, json, readJson } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { changeOwnPassword } from "@/modules/staff/service";
import { parsePasswordChange } from "@/modules/staff/validation";

// Any team member: change their own password (needs the current one).
export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  return handle(async () => {
    const { current, next } = parsePasswordChange(b);
    await changeOwnPassword(auth.me, current, next);
    return json({ ok: true });
  });
}
