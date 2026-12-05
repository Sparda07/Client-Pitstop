// Dates are stored in UTC ("YYYY-MM-DD HH:MM:SS"). The shop works in Dhaka time (UTC+6).
const DHAKA_OFFSET_MS = 6 * 3600 * 1000;

export type Range = "today" | "7d" | "30d" | "month" | "year" | "all";

/** A stored UTC timestamp, shifted so its UTC fields read as Dhaka local time. */
export const toDhaka = (s: string): Date =>
  new Date(new Date(String(s).replace(" ", "T") + "Z").getTime() + DHAKA_OFFSET_MS);

/** Start of a reporting range in Dhaka time. Empty object = all time. */
export function rangeBounds(range: string): { fromUtc?: string; fromDate?: string } {
  const n = new Date(Date.now() + DHAKA_OFFSET_MS);
  const y = n.getUTCFullYear(), m = n.getUTCMonth(), d = n.getUTCDate();
  const starts: Record<string, number> = {
    today: Date.UTC(y, m, d),
    "7d": Date.UTC(y, m, d - 6),
    "30d": Date.UTC(y, m, d - 29),
    month: Date.UTC(y, m, 1),
    year: Date.UTC(y, 0, 1),
  };
  const start = starts[range];
  if (start == null) return {};
  return {
    fromDate: new Date(start).toISOString().slice(0, 10),
    fromUtc: new Date(start - DHAKA_OFFSET_MS).toISOString().slice(0, 19).replace("T", " "),
  };
}

/** Dhaka midnight of a "YYYY-MM-DD" day as a stored UTC timestamp ("2026-12-05" → "2026-12-04 18:00:00"). */
export const dhakaDayStartUtc = (iso: string): string =>
  new Date(new Date(iso + "T00:00:00Z").getTime() - DHAKA_OFFSET_MS).toISOString().slice(0, 19).replace("T", " ");

/** Dhaka "YYYY-MM-DD" of a stored UTC timestamp. */
export const dhakaDate = (s: string): string => toDhaka(s).toISOString().slice(0, 10);

/** Today's date in Dhaka, "YYYY-MM-DD". */
export const todayDhaka = (): string => new Date(Date.now() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

/** "2 Nov 2026" in the viewer's timezone. Accepts a stored timestamp or a "YYYY-MM-DD" date. */
export const formatDay = (s: string): string =>
  new Date(String(s).includes(" ") ? String(s).replace(" ", "T") + "Z" : s + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric",
  });

/** "2 Nov, 2:30 pm" in the viewer's timezone, for a stored timestamp. */
export const formatDateTime = (s: string): string =>
  new Date(String(s).replace(" ", "T") + "Z").toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
