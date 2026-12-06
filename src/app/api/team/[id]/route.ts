import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { toId } from "@/lib/sanitize";
import { requireSuper } from "@/modules/auth/guard";
import { removeMember, updateMember } from "@/modules/staff/service";

// Super admin: change someone's role, block/unblock, set a new password or edit their profile.
export async function PATCH(req: NextRequest, { params }: IdParams) {
  const auth = await requireSuper(req);
  if (auth.error) return auth.error;
  const b = await readJson(req);
  if (!b) return json({ error: "Bad request" }, 400);
  return handle(async () => json(await updateMember(auth.me, toId((await params).id), b)));
}

// Super admin: remove someone from the team.
export async function DELETE(req: NextRequest, { params }: IdParams) {
  const auth = await requireSuper(req);
  if (auth.error) return auth.error;
  return handle(async () => {
    await removeMember(auth.me, toId((await params).id));
    return json({ ok: true });
  });
}
