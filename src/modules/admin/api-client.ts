// Browser-side helper for calling the admin API.
//
// Speed: two sections asking for the same data at the same moment share one request, and the last answer of each GET
// is kept, so a section opened again shows its data at once (peek) while it reloads in the background.

/** Fired when the session ran out, so the app can show the login screen. */
export const LOGOUT_EVENT = "pitstop-logout";

export type Toast = (text: string, isError?: boolean) => void;

interface ApiOptions {
  method?: string;
  body?: unknown;
  /** send `body` as it is (a photo Blob) instead of JSON */
  raw?: boolean;
}

const inflight = new Map<string, Promise<unknown>>();
const last = new Map<string, unknown>();

/** The last answer of GET `path` in this browser tab, if there was one. */
export const peek = <T>(path: string): T | undefined => last.get(path) as T | undefined;

/** Forget all kept answers (after logging out, so the next person never sees them). */
export const clearApiCache = () => last.clear();

/** Calls /api<path>. Throws an Error with the server's message when the request fails. */
export function api<T = any>(path: string, opts: ApiOptions = {}): Promise<T> {
  const method = opts.method ?? "GET";
  if (method !== "GET") return send<T>(path, method, opts);
  const running = inflight.get(path);
  if (running) return running as Promise<T>;
  const p = send<T>(path, method, opts)
    .then((data) => {
      last.set(path, data);
      return data;
    })
    .finally(() => inflight.delete(path));
  inflight.set(path, p);
  return p;
}

async function send<T>(path: string, method: string, { body, raw }: ApiOptions): Promise<T> {
  const res = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers: body && !raw ? { "Content-Type": "application/json" } : undefined,
    body: body ? (raw ? (body as BodyInit) : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") {
    clearApiCache();
    window.dispatchEvent(new Event(LOGOUT_EVENT));
    throw new Error("Please log in again");
  }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data as T;
}

/** Message of an unknown thrown value. */
export const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));
