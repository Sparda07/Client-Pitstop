// "Open now" / "Closed · opens …" for the shop, in Dhaka time (UTC+6) whatever the visitor's timezone.
import { WEEKDAYS } from "./calendar";

const DHAKA_OFFSET_MS = 6 * 3600 * 1000;

export interface OpeningHours {
  /** opening hour, 0–23 */
  opens: number;
  /** closing hour, 1–24 */
  closes: number;
  /** 0 = Sunday … 6 = Saturday */
  closedDays: number[];
}

/** "11 AM", "10 PM" */
const clock = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "AM" : "PM"}`;

export function openStatus(nowMs: number, hours: OpeningHours): { open: boolean; text: string } {
  const d = new Date(nowMs + DHAKA_OFFSET_MS);
  const day = d.getUTCDay();
  const hour = d.getUTCHours() + d.getUTCMinutes() / 60;
  const openDay = (wd: number) => !hours.closedDays.includes(wd);

  if (openDay(day) && hour >= hours.opens && hour < hours.closes) return { open: true, text: `Open now · closes ${clock(hours.closes)}` };
  if (openDay(day) && hour < hours.opens) return { open: false, text: `Closed · opens today at ${clock(hours.opens)}` };
  for (let i = 1; i <= 7; i++) {
    const wd = (day + i) % 7;
    if (openDay(wd)) return { open: false, text: `Closed · opens ${i === 1 ? "tomorrow" : WEEKDAYS[wd]} at ${clock(hours.opens)}` };
  }
  return { open: false, text: "Closed" };
}
