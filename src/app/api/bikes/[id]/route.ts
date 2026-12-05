import type { NextRequest } from "next/server";
import { handle, json, readJson, type IdParams } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { deleteBike, updateBike } from "@/modules/bikes/repository";
import { parseBikeInput } from "@/modules/bikes/validation";

export async function PUT(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const id = Number((await params).id);
  const b = (await readJson(req)) ?? {};
  return handle(async () => {
    await updateBike(id, parseBikeInput(b));
    return json({ ok: true });
  });
}

export async function DELETE(req: NextRequest, { params }: IdParams) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  await deleteBike(Number((await params).id));
  return json({ ok: true });
}
