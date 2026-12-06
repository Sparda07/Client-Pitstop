// Passwords are stored as "pbkdf2$<iterations>$<salt hex>$<hash hex>" (PBKDF2-SHA256, Web Crypto), never as plain text.
// 100 000 iterations is the most Cloudflare Workers allow.
const ITERATIONS = 100_000;
const enc = new TextEncoder();
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const unhex = (s: string): Uint8Array<ArrayBuffer> => new Uint8Array((s.match(/../g) ?? []).map((h) => parseInt(h, 16)));

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return hex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${hex(salt)}$${await derive(password, salt, ITERATIONS)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [kind, iter, salt, hash] = String(stored || "").split("$");
  const n = Number(iter);
  if (kind !== "pbkdf2" || !Number.isInteger(n) || n < 1 || n > ITERATIONS || !salt || !hash) return false;
  const got = await derive(password, unhex(salt), n);
  if (got.length !== hash.length) return false;
  let r = 0; // constant-time compare
  for (let i = 0; i < got.length; i++) r |= got.charCodeAt(i) ^ hash.charCodeAt(i);
  return r === 0;
}
