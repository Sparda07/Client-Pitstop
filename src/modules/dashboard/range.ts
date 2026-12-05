import { addDays } from "@/lib/calendar";

export type Preset = "today" | "7d" | "30d" | "month" | "year";

export const PRESETS: [Preset, string][] = [
  ["today", "Today"],
  ["7d", "7 days"],
  ["30d", "30 days"],
  ["month", "This month"],
  ["year", "This year"],
];

/** Dates for a preset, ending today (Dhaka date). */
export function rangeFor(preset: Preset, today: string): { from: string; to: string } {
  const from = {
    today,
    "7d": addDays(today, -6),
    "30d": addDays(today, -29),
    month: today.slice(0, 8) + "01",
    year: today.slice(0, 5) + "01-01",
  }[preset];
  return { from, to: today };
}
