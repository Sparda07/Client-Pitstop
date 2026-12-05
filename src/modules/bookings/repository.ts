import type { BookingRow } from "@/db/schema";
import type { BookingStatus } from "./status";
import type { Booking } from "./types";

export const toBooking = (r: BookingRow): Booking => ({
  id: r.id, name: r.name, phone: r.phone, email: r.email, bike: r.bike, service: r.service, date: r.date, details: r.details,
  status: r.status as BookingStatus, created_at: r.createdAt,
});
