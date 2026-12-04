import { json, requireUser } from "@/lib/auth";
import { getEnv } from "@/lib/cf";

export async function POST(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) return json({ error: "No image received" }, 400);
  if (buf.byteLength > 2e6) return json({ error: "Image too large" }, 413);
  const key = crypto.randomUUID() + ".jpg";
  await (await getEnv()).PHOTOS.put(key, buf, { httpMetadata: { contentType: "image/jpeg" } });
  return json({ url: "/img/" + key });
}
