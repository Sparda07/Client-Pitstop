import { describe, expect, test } from "vitest";
import { rangeFor } from "@/modules/dashboard/range";

describe("rangeFor", () => {
  const today = "2026-12-05";
  test("presets", () => {
    expect(rangeFor("today", today)).toEqual({ from: today, to: today });
    expect(rangeFor("7d", today)).toEqual({ from: "2026-11-29", to: today });
    expect(rangeFor("30d", today)).toEqual({ from: "2026-11-06", to: today });
    expect(rangeFor("month", today)).toEqual({ from: "2026-12-01", to: today });
    expect(rangeFor("year", today)).toEqual({ from: "2026-01-01", to: today });
  });
});
