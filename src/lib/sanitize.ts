// Input cleaning shared by every API module. Never trust what the browser sends.

/** Trimmed string, cut to `max` characters. null/undefined become "". */
export const clean = (v: unknown, max: number): string => String(v ?? "").trim().slice(0, max);

/** Whole taka amount, never negative. */
export const money = (v: unknown): number => Math.max(0, Math.round(Number(v) || 0));

/** Whole count, never negative. */
export const count = (v: unknown): number => Math.max(0, Math.floor(Number(v) || 0));

/** Only our own /img/<key> photos or https links are allowed as image URLs. */
export const imgOk = (s: string): string => (/^(\/img\/[\w.-]+|https:\/\/.+)$/.test(s) ? s : "");

/** Bangladesh mobile number as 01XXXXXXXXX (accepts +880 / 880 prefix). "" if invalid. */
export function normPhone(v: unknown): string {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("880")) d = "0" + d.slice(3);
  return /^01[3-9]\d{8}$/.test(d) ? d : "";
}
