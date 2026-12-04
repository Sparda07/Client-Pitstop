export const esc = (s) => String(s ?? "");
export const taka = (p) => (typeof p === "number" ? "৳" + p.toLocaleString("en-IN") : p === "" ? "No price" : p);
export const LOW_STOCK_AT = 5; // "Low stock" at or below this number
export const stock = (p) => { const n = Number(p.qty) || 0; return n <= 0 ? "out" : n <= LOW_STOCK_AT ? "low" : "in"; };
export const LABEL = { in: "In stock", low: "Low stock", out: "Out of stock" };

export async function api(path, { method = "GET", body, raw } = {}) {
  const res = await fetch("/api" + path, {
    method, credentials: "same-origin",
    headers: body && !raw ? { "Content-Type": "application/json" } : undefined,
    body: body ? (raw ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") { window.dispatchEvent(new Event("pitstop-logout")); throw new Error("Please log in again"); }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
