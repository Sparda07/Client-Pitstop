// Browser-side helper for calling the admin API.

/** Fired when the session ran out, so the app can show the login screen. */
export const LOGOUT_EVENT = "pitstop-logout";

export type Toast = (text: string, isError?: boolean) => void;

interface ApiOptions {
  method?: string;
  body?: unknown;
  /** send `body` as it is (a photo Blob) instead of JSON */
  raw?: boolean;
}

/** Calls /api<path>. Throws an Error with the server's message when the request fails. */
export async function api<T = any>(path: string, { method = "GET", body, raw }: ApiOptions = {}): Promise<T> {
  const res = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers: body && !raw ? { "Content-Type": "application/json" } : undefined,
    body: body ? (raw ? (body as BodyInit) : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") {
    window.dispatchEvent(new Event(LOGOUT_EVENT));
    throw new Error("Please log in again");
  }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data as T;
}

/** Message of an unknown thrown value. */
export const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e));
