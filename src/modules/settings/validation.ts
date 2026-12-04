import { money } from "@/lib/sanitize";
import { DEFAULT_SETTINGS, type Settings } from "./types";

const num = (v: string | null | undefined, fallback: number) => (v != null && v !== "" && !isNaN(Number(v)) ? Number(v) : fallback);
const digits = (v: unknown) => String(v || "").replace(/\D/g, "").slice(0, 15);

/** Key/value rows from the database → Settings (missing keys use the defaults). */
export function settingsFromRows(rows: { key: string; value: string | null }[]): Settings {
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    deliveryDhaka: num(m.deliveryDhaka, DEFAULT_SETTINGS.deliveryDhaka),
    deliveryOutside: num(m.deliveryOutside, DEFAULT_SETTINGS.deliveryOutside),
    cod: m.cod != null ? m.cod === "1" || m.cod === "true" : true,
    bkash: m.bkash || "",
    nagad: m.nagad || "",
  };
}

/** Admin form body → clean Settings. */
export function parseSettingsInput(b: Record<string, unknown>): Settings {
  return {
    deliveryDhaka: money(b.deliveryDhaka),
    deliveryOutside: money(b.deliveryOutside),
    bkash: digits(b.bkash),
    nagad: digits(b.nagad),
    cod: !!b.cod,
  };
}
