import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookings } from "@/db/schema";
import { HttpError } from "@/lib/http";
import { sendLater } from "@/modules/email/send";
import { bookingConfirmedEmail, type BookingRequest } from "@/modules/email/templates";
import { toBooking } from "./repository";
import { isBookingStatus } from "./status";
import type { Booking } from "./types";

/** Saves a booking from the website form. */
export async function saveBooking(r: BookingRequest): Promise<Booking> {
  const db = await getDb();
  const [row] = await db.insert(bookings).values(r).returning();
  return toBooking(row);
}

/** Newest first. */
export async function listBookings(limit = 300): Promise<Booking[]> {
  const db = await getDb();
  return (await db.select().from(bookings).orderBy(desc(bookings.id)).limit(limit)).map(toBooking);
}

/** Changes a booking's status. Confirming it emails the customer. */
export async function setBookingStatus(id: number, status: unknown): Promise<Booking> {
  if (!isBookingStatus(status)) throw new HttpError(400, "Unknown status");
  const db = await getDb();
  const [old] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
  if (!old) throw new HttpError(404, "Booking not found");
  const [row] = await db.update(bookings).set({ status }).where(eq(bookings.id, id)).returning();
  const b = toBooking(row);
  if (status === "confirmed" && old.status !== "confirmed" && b.email) sendLater(bookingConfirmedEmail(b));
  return b;
}
