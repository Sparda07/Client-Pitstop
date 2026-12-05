// Input cleaning shared by every API module. Never trust what the browser sends.

/** Trimmed string, cut to `max` characters. null/undefined become "". */
export const clean = (v: unknown, max: number): string => String(v ?? "").trim().slice(0, max);

/** Largest value a Postgres `integer` column holds. */
const MAX_INT = 2147483647;

/** Whole taka amount, never negative. */
export const money = (v: unknown): number => Math.min(MAX_INT, Math.max(0, Math.round(Number(v) || 0)));

/** Whole count, never negative. */
export const count = (v: unknown): number => Math.min(MAX_INT, Math.max(0, Math.floor(Number(v) || 0)));

/** A row id from the browser or URL. 0 (matches nothing) when it is not a whole number the database can hold. */
export const toId = (v: unknown): number => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= MAX_INT ? n : 0;
};

/** Allowed image URLs: uploaded photos (/img/<key>), the site's own files (/images/…) or https links. */
export const imgOk = (s: string): string =>
  /^(\/img\/[\w.-]+|\/images\/[\w./-]+|https:\/\/.+)$/.test(s) && !s.includes("..") ? s : "";

/** Bangladesh mobile number as 01XXXXXXXXX (accepts +880 / 880 prefix). "" if invalid. */
export function normPhone(v: unknown): string {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("880")) d = "0" + d.slice(3);
  return /^01[3-9]\d{8}$/.test(d) ? d : "";
}

/** Email address, trimmed and lower-cased. "" if it does not look like one (one line, no spaces, a dot in the domain). */
export function normEmail(v: unknown): string {
  const s = String(v ?? "").trim().toLowerCase();
  return s.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? s : "";
}
