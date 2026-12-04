import { getEnv } from "@/lib/cf";

export async function GET(req, { params }) {
  const { key } = await params;
  if (!/^[\w.-]+$/.test(key)) return new Response("Not found", { status: 404 });
  const o = await (await getEnv()).PHOTOS.get(key);
  if (!o) return new Response("Not found", { status: 404 });
  return new Response(o.body, {
    headers: { "Content-Type": o.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "public,max-age=31536000,immutable", ETag: o.httpEtag },
  });
}
