// Profile pictures: a square JPEG made in the browser, kept in the R2 photo bucket as avatar-<id>-<random>.jpg.

/** Side of the stored square, in pixels (sharp on phones at the largest size shown, 80px). */
export const AVATAR_PX = 320;
export const MAX_AVATAR_BYTES = 500_000;

/** True when the bytes start like a JPEG file (so nothing else is ever stored as a picture). */
export function isJpeg(data: ArrayBuffer): boolean {
  const b = new Uint8Array(data, 0, Math.min(3, data.byteLength));
  return b.length === 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
}

/** The largest square in the middle of a w×h photo. */
export function squareCrop(w: number, h: number): { sx: number; sy: number; side: number } {
  const side = Math.min(w, h);
  return { sx: Math.round((w - side) / 2), sy: Math.round((h - side) / 2), side };
}

/** R2 key of a stored profile picture URL ("/img/avatar-….jpg"), or null for anything else. */
export function avatarKey(url: string): string | null {
  const m = /^\/img\/(avatar-[\w-]+\.jpg)$/.exec(url || "");
  return m ? m[1] : null;
}
