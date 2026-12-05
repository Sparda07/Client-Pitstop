import { describe, expect, test } from "vitest";
import { addDays, formatLong, isIsoDate, isoDate, monthGrid, weekday, weekdayHeads } from "@/lib/calendar";

describe("calendar helpers", () => {
  test("isoDate rolls over months and years", () => {
    expect(isoDate(2026, 11, 32)).toBe("2027-01-01");
    expect(isoDate(2026, 2, 0)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  test("weekday and long format", () => {
    expect(weekday("2026-12-05")).toBe(6); // Saturday
    expect(formatLong("2026-12-20")).toBe("Sun, 20 Dec 2026");
  });
  test("isIsoDate only accepts real dates", () => {
    expect(isIsoDate("2026-02-28")).toBe(true);
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("20-12-2026")).toBe(false);
    expect(isIsoDate(undefined)).toBe(false);
  });
  test("month grid: six weeks starting on Saturday", () => {
    const g = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(g).toHaveLength(42);
    expect(weekday(g[0].iso)).toBe(6);
    expect(g[0]).toEqual({ iso: "2026-11-28", day: 28, inMonth: false });
    expect(g.find((c) => c.inMonth)?.iso).toBe("2026-12-01");
    expect(g.filter((c) => c.inMonth)).toHaveLength(31);
    expect(weekdayHeads()[0]).toBe("Sat");
  });
});
