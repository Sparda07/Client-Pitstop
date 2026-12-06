import type { NextRequest } from "next/server";
import { handle, json } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { clearOwnAvatar, setOwnAvatar } from "@/modules/staff/service";

// Any team member: their own profile picture. The browser sends a square JPEG (see staff/avatar.ts).
export async function PUT(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const data = await req.arrayBuffer();
  return handle(async () => json(await setOwnAvatar(auth.me, data)));
}

export async function DELETE(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  return handle(async () => json(await clearOwnAvatar(auth.me)));
}
