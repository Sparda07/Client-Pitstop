import { describe, expect, test } from "vitest";
import { BOOKING_STATUS_LABEL, BOOKING_STATUSES, isBookingStatus } from "@/modules/bookings/status";

describe("booking status", () => {
  test("known statuses", () => {
    expect(BOOKING_STATUSES).toEqual(["new", "confirmed", "done", "cancelled"]);
    expect(isBookingStatus("done")).toBe(true);
    expect(isBookingStatus("maybe")).toBe(false);
    expect(BOOKING_STATUS_LABEL.new).toBe("New");
  });
});
