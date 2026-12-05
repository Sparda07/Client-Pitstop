export const BOOKING_STATUSES = ["new", "confirmed", "done", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const isBookingStatus = (s: unknown): s is BookingStatus => BOOKING_STATUSES.includes(s as BookingStatus);

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = { new: "New", confirmed: "Confirmed", done: "Done", cancelled: "Cancelled" };
