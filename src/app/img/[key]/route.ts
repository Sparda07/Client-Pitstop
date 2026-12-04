import { getPhoto, isPhotoKey } from "@/modules/media/repository";

export async function GET(_req: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const photo = isPhotoKey(key) ? await getPhoto(key) : null;
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo.body as unknown as BodyInit, {
    headers: {
      "Content-Type": photo.httpMetadata?.contentType || "image/jpeg",
      "Cache-Control": "public,max-age=31536000,immutable",
      ETag: photo.httpEtag,
    },
  });
}
