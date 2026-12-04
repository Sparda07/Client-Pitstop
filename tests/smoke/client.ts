// Tiny HTTP client for smoke tests that run against a live dev server.
export const BASE_URL = process.env.SMOKE_URL ?? "http://localhost:3000";

export interface ApiResult<T = any> {
  status: number;
  body: T;
  headers: Headers;
}

interface ApiOptions {
  method?: string;
  body?: unknown;
  raw?: BodyInit;
  cookie?: string;
  origin?: string;
}

export async function api<T = any>(path: string, opts: ApiOptions = {}): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (opts.cookie) headers.Cookie = opts.cookie;
  if (opts.origin) headers.Origin = opts.origin;
  const res = await fetch(BASE_URL + path, {
    method: opts.method ?? "GET",
    headers,
    body: opts.raw ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
  });
  const text = await res.text();
  let body: any = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: res.status, body, headers: res.headers };
}

export async function login(user = "admin", password = "admin123"): Promise<string> {
  const res = await api("/api/login", { method: "POST", body: { user, password } });
  if (res.status !== 200) throw new Error("login failed: " + JSON.stringify(res.body));
  const set = res.headers.get("set-cookie") ?? "";
  const cookie = set.split(";")[0];
  if (!cookie.startsWith("pitstop_session=")) throw new Error("no session cookie");
  return cookie;
}
