import { and, desc, eq, ne, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { usedBikes, type UsedBikeRow } from "@/db/schema";
import { HttpError } from "@/lib/http";
import type { BikeStatus, UsedBike } from "./types";
import type { BikeInput } from "./validation";

const toBike = (r: UsedBikeRow): UsedBike => ({
  id: r.id, title: r.title, brand: r.brand, year: r.year, price: r.price, odo: r.odo, specs: r.specs ?? [],
  description: r.description, images: r.images ?? [], contactName: r.contactName, contactPhone: r.contactPhone,
  status: r.status as BikeStatus, featured: r.featured, created_at: r.createdAt,
});

/** Available bikes first (featured ones on top), then sold ones; newest first within each. */
const ORDER = [sql`case ${usedBikes.status} when 'available' then 0 when 'sold' then 1 else 2 end`, desc(usedBikes.featured), desc(usedBikes.id)];

/** Bikes for the website (hidden ones left out), or every bike for the admin. */
export async function listBikes({ includeHidden = false } = {}): Promise<UsedBike[]> {
  const db = await getDb();
  const rows = await db.select().from(usedBikes).where(includeHidden ? undefined : ne(usedBikes.status, "hidden")).orderBy(...ORDER);
  return rows.map(toBike);
}

/** One bike for the website, or null when it does not exist or is hidden. */
export async function getPublicBike(id: number): Promise<UsedBike | null> {
  if (!Number.isInteger(id) || id <= 0) return null;
  const db = await getDb();
  const [row] = await db.select().from(usedBikes).where(and(eq(usedBikes.id, id), ne(usedBikes.status, "hidden"))).limit(1);
  return row ? toBike(row) : null;
}

export async function createBike(input: BikeInput): Promise<number> {
  const db = await getDb();
  const [{ id }] = await db.insert(usedBikes).values(input).returning({ id: usedBikes.id });
  return id;
}

export async function updateBike(id: number, input: BikeInput): Promise<void> {
  const db = await getDb();
  const done = await db.update(usedBikes).set(input).where(eq(usedBikes.id, id)).returning({ id: usedBikes.id });
  if (!done.length) throw new HttpError(404, "Bike not found");
}

/** Deletes a listing. (Its photos stay in storage; they are small and may be reused.) */
export async function deleteBike(id: number): Promise<void> {
  const db = await getDb();
  await db.delete(usedBikes).where(eq(usedBikes.id, id));
}
