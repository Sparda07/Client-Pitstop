import { getEnv } from "./cf";

export const COOKIE = "pitstop_session";
export const SESSION_SECONDS = 12 * 3600;
const enc = new TextEncoder();

export const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

async function sign(msg, key) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// USERS secret looks like:  name:password,name2:password2
export async function checkLogin(user, password) {
  const { USERS } = await getEnv();
  return String(USERS || "").split(",").some((x) => same(x.trim(), `${user}:${password}`));
}
export async function makeToken(user) {
  const { USERS } = await getEnv();
  const exp = Date.now() + SESSION_SECONDS * 1000;
  return `${user}.${exp}.${await sign(user + "." + exp, USERS)}`;
}
export async function readUser(req) {
  const t = req.cookies.get(COOKIE)?.value || "";
  const i2 = t.lastIndexOf("."), i1 = t.lastIndexOf(".", i2 - 1);
  if (i1 < 1 || i2 < 0) return null;
  const name = t.slice(0, i1), exp = t.slice(i1 + 1, i2), sig = t.slice(i2 + 1);
  if (!(Date.now() < Number(exp))) return null;
  const { USERS } = await getEnv();
  return same(sig, await sign(name + "." + exp, USERS)) ? name : null;
}
// Use at the top of every admin-only route: const a = await requireUser(req); if (a.error) return a.error;
export async function requireUser(req) {
  if (!["GET", "HEAD"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(req.url).host) return { error: json({ error: "Blocked" }, 403) };
  }
  const user = await readUser(req);
  return user ? { user } : { error: json({ error: "Please log in" }, 401) };
}
