"use client";

import type { Dispatch, SetStateAction } from "react";
import type { Toast } from "@/modules/admin/api-client";
import type { Booking } from "../types";

export function BookingsSection({ bookings }: { bookings: Booking[]; setBookings: Dispatch<SetStateAction<Booking[]>>; toast: Toast }) {
  return <p className="text-muted">{bookings.length} bookings</p>;
}
