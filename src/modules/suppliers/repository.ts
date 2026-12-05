import { count, eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { purchases, suppliers } from "@/db/schema";
import { HttpError } from "@/lib/http";
import type { Supplier } from "./types";
import type { SupplierInput } from "./validation";

/** All suppliers A–Z with how much was bought and paid. */
export async function listSuppliers(): Promise<Supplier[]> {
  const db = await getDb();
  return db
    .select({
      id: suppliers.id, name: suppliers.name, phone: suppliers.phone, email: suppliers.email, address: suppliers.address,
      note: suppliers.note, logo: suppliers.logo, showOnSite: suppliers.showOnSite, created_at: suppliers.createdAt,
      purchases: count(purchases.id),
      total: sql<number>`coalesce(sum(${purchases.total}), 0)`.mapWith(Number),
      paid: sql<number>`coalesce(sum(${purchases.paid}), 0)`.mapWith(Number),
    })
    .from(suppliers)
    .leftJoin(purchases, eq(purchases.supplierId, suppliers.id))
    .groupBy(suppliers.id)
    .orderBy(sql`lower(${suppliers.name}) collate "C"`); // A–Z by character code, like D1 did
}

export async function createSupplier(input: SupplierInput): Promise<number> {
  const db = await getDb();
  const [{ id }] = await db.insert(suppliers).values(input).returning({ id: suppliers.id });
  return id;
}

export async function updateSupplier(id: number, input: SupplierInput): Promise<void> {
  await (await getDb()).update(suppliers).set(input).where(eq(suppliers.id, id));
}

/** A supplier with purchases cannot be deleted. */
export async function deleteSupplier(id: number): Promise<void> {
  const db = await getDb();
  const [{ n }] = await db.select({ n: count() }).from(purchases).where(eq(purchases.supplierId, id));
  if (n) throw new HttpError(409, "This supplier has purchases. Delete those first.");
  await db.delete(suppliers).where(eq(suppliers.id, id));
}

/** Suppliers the shop chose to show as partners on the website (name and logo only). */
export async function listPartners(): Promise<{ name: string; logo: string }[]> {
  const db = await getDb();
  return db.select({ name: suppliers.name, logo: suppliers.logo }).from(suppliers).where(eq(suppliers.showOnSite, true)).orderBy(sql`lower(${suppliers.name})`);
}
