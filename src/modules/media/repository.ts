// Product photos in the R2 bucket, served at /img/<key>.
import { and, count, eq, ne } from "drizzle-orm";
import { getDb } from "@/db/client";
import { products } from "@/db/schema";
import { getEnv } from "@/lib/cloudflare";

export const MAX_PHOTO_BYTES = 2e6;
export const isPhotoKey = (key: string) => /^[\w.-]+$/.test(key);

/** Saves a JPEG and returns its public URL ("/img/<uuid>.jpg"). */
export async function savePhoto(data: ArrayBuffer): Promise<string> {
  const key = crypto.randomUUID() + ".jpg";
  await (await getEnv()).PHOTOS.put(key, data, { httpMetadata: { contentType: "image/jpeg" } });
  return "/img/" + key;
}

export async function getPhoto(key: string) {
  return (await getEnv()).PHOTOS.get(key);
}

/** Deletes a photo from R2 when no other product uses it any more. */
export async function dropPhotoIfUnused(url: string, exceptProductId: number): Promise<void> {
  const m = /^\/img\/([\w.-]+)$/.exec(url || "");
  if (!m) return;
  const db = await getDb();
  const [{ used }] = await db.select({ used: count() }).from(products).where(and(eq(products.img, url), ne(products.id, exceptProductId)));
  if (!used) await (await getEnv()).PHOTOS.delete(m[1]);
}
