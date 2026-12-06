// Product photos in the R2 bucket, served at /img/<key>.
import { and, count, eq, ne } from "drizzle-orm";
import { getDb } from "@/db/client";
import { products } from "@/db/schema";
import { getEnv } from "@/lib/cloudflare";
import { HttpError } from "@/lib/http";

export const MAX_PHOTO_BYTES = 2e6;
export const isPhotoKey = (key: string) => /^[\w.-]+$/.test(key);

/** The R2 photo bucket. Missing when the site runs outside Cloudflare (e.g. on Vercel). */
async function bucket() {
  const photos = (await getEnv()).PHOTOS;
  if (!photos) throw new HttpError(503, "Photo uploads only work on the Cloudflare version of the site");
  return photos;
}

/** Saves a JPEG and returns its public URL ("/img/<key>"); the key is a new random name unless given. */
export async function savePhoto(data: ArrayBuffer, key = crypto.randomUUID() + ".jpg"): Promise<string> {
  await (await bucket()).put(key, data, { httpMetadata: { contentType: "image/jpeg" } });
  return "/img/" + key;
}

/** Deletes one photo from R2 (does nothing when the site runs without R2). */
export async function deletePhoto(key: string): Promise<void> {
  await (await getEnv()).PHOTOS?.delete(key);
}

export async function getPhoto(key: string) {
  return (await getEnv()).PHOTOS?.get(key) ?? null;
}

/** Deletes a photo from R2 when no other product uses it any more. */
export async function dropPhotoIfUnused(url: string, exceptProductId: number): Promise<void> {
  const m = /^\/img\/([\w.-]+)$/.exec(url || "");
  if (!m) return;
  const db = await getDb();
  const [{ used }] = await db.select({ used: count() }).from(products).where(and(eq(products.img, url), ne(products.id, exceptProductId)));
  if (!used) await (await bucket()).delete(m[1]);
}
