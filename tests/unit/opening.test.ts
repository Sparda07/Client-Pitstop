import { describe, expect, test } from "vitest";
import { openStatus } from "@/lib/opening";

// Shop: 11:00–22:00 Dhaka time, closed Tuesday and Wednesday. 5 Dec 2026 is a Saturday.
const hours = { opens: 11, closes: 22, closedDays: [2, 3] };
const at = (utc: string) => openStatus(Date.parse(utc), hours);

describe("openStatus (Dhaka time)", () => {
  test("open during the day, with closing time", () => {
    expect(at("2026-12-05T09:00:00Z")).toEqual({ open: true, text: "Open now · closes 10 PM" }); // Sat 15:00
  });
  test("before opening on an open day", () => {
    expect(at("2026-12-05T03:00:00Z")).toEqual({ open: false, text: "Closed · opens today at 11 AM" }); // Sat 09:00
  });
  test("after closing: the next day", () => {
    expect(at("2026-12-05T17:00:00Z")).toEqual({ open: false, text: "Closed · opens tomorrow at 11 AM" }); // Sat 23:00
  });
  test("skips the closed days", () => {
    expect(at("2026-12-07T17:00:00Z").text).toBe("Closed · opens Thu at 11 AM"); // Mon 23:00
    expect(at("2026-12-08T06:00:00Z").text).toBe("Closed · opens Thu at 11 AM"); // Tue 12:00
  });
  test("closing time itself counts as closed", () => {
    expect(at("2026-12-05T16:00:00Z").open).toBe(false); // Sat 22:00
  });
});
