import { afterEach, describe, expect, test, vi } from "vitest";
import { rangeBounds, toDhaka, todayDhaka } from "@/lib/dates";

afterEach(() => vi.useRealTimers());

describe("dates", () => {
  test("toDhaka shifts UTC by 6 hours", () => {
    expect(toDhaka("2026-01-01 20:00:00").toISOString().startsWith("2026-01-02T02:00")).toBe(true);
  });
  test("rangeBounds all time is empty", () => {
    expect(rangeBounds("all")).toEqual({});
  });
  test("rangeBounds month starts on the 1st in Dhaka", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T20:00:00Z")); // 5 Dec 02:00 in Dhaka
    expect(rangeBounds("month")).toEqual({ fromDate: "2026-12-01", fromUtc: "2026-11-30 18:00:00" });
    expect(rangeBounds("today")).toEqual({ fromDate: "2026-12-05", fromUtc: "2026-12-04 18:00:00" });
    expect(todayDhaka()).toBe("2026-12-05");
  });
});
