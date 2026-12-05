import { HttpError } from "@/lib/http";
import { clean, count, imgOk, money } from "@/lib/sanitize";
import { BIKE_STATUSES, type BikeSpec, type BikeStatus, type UsedBike } from "./types";

/** What the admin may save for a bike (everything except id and created_at). */
export type BikeInput = Omit<UsedBike, "id" | "created_at">;

const yearOrNull = (v: unknown): number | null => {
  const y = Math.floor(Number(v));
  return v !== "" && v != null && y >= 1950 && y <= new Date().getFullYear() + 1 ? y : null;
};

/** Admin form body → clean bike. Throws 400 when the name is missing. */
export function parseBikeInput(b: Record<string, unknown>): BikeInput {
  const title = clean(b.title, 120);
  if (!title) throw new HttpError(400, "Bike name is required");
  const specs: BikeSpec[] = (Array.isArray(b.specs) ? (b.specs as Record<string, unknown>[]) : [])
    .map((s) => ({ label: clean(s?.label, 40), value: clean(s?.value, 120) }))
    .filter((s) => s.label && s.value)
    .slice(0, 30);
  const images = (Array.isArray(b.images) ? b.images : [])
    .map((u) => imgOk(String(u || "").slice(0, 300)))
    .filter(Boolean)
    .slice(0, 12);
  return {
    title,
    brand: clean(b.brand, 60),
    year: yearOrNull(b.year),
    price: money(b.price),
    odo: count(b.odo),
    specs,
    description: clean(b.description, 3000),
    images,
    contactName: clean(b.contactName, 80),
    contactPhone: clean(b.contactPhone, 20),
    status: BIKE_STATUSES.includes(b.status as BikeStatus) ? (b.status as BikeStatus) : "available",
    featured: !!b.featured,
  };
}
