// Admin sessions: a signed cookie "<user>.<expiresAt>.<hmac>". The USERS secret is also the signing key.
const enc = new TextEncoder();

export const SESSION_COOKIE = "pitstop_session";
export const SESSION_SECONDS = 12 * 3600;

async function hmac(message: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string compare. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** USERS looks like "name:password,name2:password2". */
export function isValidLogin(user: string, password: string, users: string): boolean {
  return String(users || "").split(",").some((entry) => sameText(entry.trim(), `${user}:${password}`));
}

export async function createToken(user: string, secret: string, now = Date.now()): Promise<string> {
  const exp = now + SESSION_SECONDS * 1000;
  return `${user}.${exp}.${await hmac(user + "." + exp, secret)}`;
}

/** The user name inside a valid, unexpired token; otherwise null. */
export async function verifyToken(token: string, secret: string, now = Date.now()): Promise<string | null> {
  const i2 = token.lastIndexOf(".");
  const i1 = token.lastIndexOf(".", i2 - 1);
  if (i1 < 1 || i2 < 0) return null;
  const name = token.slice(0, i1), exp = token.slice(i1 + 1, i2), sig = token.slice(i2 + 1);
  if (!(now < Number(exp))) return null;
  return sameText(sig, await hmac(name + "." + exp, secret)) ? name : null;
}

/** Cookie settings for a session (maxAge 0 = log out). */
export const sessionCookie = (value: string, maxAge = SESSION_SECONDS) =>
  ({ name: SESSION_COOKIE, value, httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge }) as const;
