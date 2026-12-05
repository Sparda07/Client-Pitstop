// Date-only helpers for the calendar picker. Dates are "YYYY-MM-DD" strings and all maths is done
// in UTC, so the viewer's timezone can never shift a day.

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** The calendar starts its weeks on this day (6 = Saturday, as on Bangladeshi calendars). */
export const WEEK_START = 6;

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" for a year, month (0–11) and day; overflowing days/months roll over. */
export function isoDate(y: number, m: number, d: number): string {
  const t = new Date(Date.UTC(y, m, d));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** [year, month (0–11), day] of a "YYYY-MM-DD" date. */
export const parts = (iso: string): [number, number, number] => {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m - 1, d];
};

export const isIsoDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && isoDate(...parts(s)) === s;

/** Day of the week, 0 = Sunday … 6 = Saturday. */
export const weekday = (iso: string): number => {
  const [y, m, d] = parts(iso);
  return new Date(Date.UTC(y, m, d)).getUTCDay();
};

/** The same day `n` days later (or earlier when negative). */
export const addDays = (iso: string, n: number): string => {
  const [y, m, d] = parts(iso);
  return isoDate(y, m, d + n);
};

/** Whole days from `a` to `b` (negative when b is earlier). */
export const daysBetween = (a: string, b: string): number => {
  const t = (iso: string) => Date.UTC(...parts(iso));
  return Math.round((t(b) - t(a)) / 86400000);
};

/** "20 Dec" */
export const formatShort = (iso: string): string => {
  const [, m, d] = parts(iso);
  return `${d} ${MONTHS[m].slice(0, 3)}`;
};

/** "Sat, 20 Dec 2026" */
export function formatLong(iso: string): string {
  const [y, m, d] = parts(iso);
  return `${WEEKDAYS[weekday(iso)]}, ${d} ${MONTHS[m].slice(0, 3)} ${y}`;
}

export interface Cell {
  iso: string;
  day: number;
  /** false for the greyed days of the previous/next month */
  inMonth: boolean;
}

/** Six weeks of days covering a month, starting on WEEK_START. */
export function monthGrid(y: number, m: number, weekStart = WEEK_START): Cell[] {
  const first = isoDate(y, m, 1);
  const lead = (weekday(first) - weekStart + 7) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const iso = addDays(first, i - lead);
    const [cy, cm, cd] = parts(iso);
    return { iso, day: cd, inMonth: cy === y && cm === m };
  });
}

/** Weekday names in calendar order, e.g. ["Sat", "Sun", …]. */
export const weekdayHeads = (weekStart = WEEK_START): string[] => WEEKDAYS.map((_, i) => WEEKDAYS[(i + weekStart) % 7]);
