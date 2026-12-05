import type { NextRequest } from "next/server";
import { handle, json } from "@/lib/http";
import { requireUser } from "@/modules/auth/guard";
import { MAX_PHOTO_BYTES, savePhoto } from "@/modules/media/repository";

// The admin shrinks photos to JPEG in the browser before sending them here.
export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.error) return auth.error;
  const data = await req.arrayBuffer();
  if (!data.byteLength) return json({ error: "No image received" }, 400);
  if (data.byteLength > MAX_PHOTO_BYTES) return json({ error: "Image too large" }, 413);
  return handle(async () => json({ url: await savePhoto(data) }));
}
