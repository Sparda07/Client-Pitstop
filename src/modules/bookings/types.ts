import type { BookingRequest } from "@/modules/email/templates";
import type { BookingStatus } from "./status";

/** A saved service booking. */
export interface Booking extends BookingRequest {
  id: number;
  status: BookingStatus;
  /** stored UTC "YYYY-MM-DD HH:MM:SS" */
  created_at: string;
}
