import { describe, expect, test } from "vitest";
import { firstName, greeting } from "@/modules/dashboard/greeting";

describe("dashboard greeting", () => {
  test("time of day", () => {
    expect(greeting(8, "Rana")).toBe("Good morning, Rana");
    expect(greeting(13, "Rana")).toBe("Good afternoon, Rana");
    expect(greeting(20, "Rana")).toBe("Good evening, Rana");
  });
  test("no name, no comma", () => {
    expect(greeting(8, "")).toBe("Good morning");
  });
  test("first word of the full name", () => {
    expect(firstName("Rana Hossain")).toBe("Rana");
    expect(firstName("  Robin  ")).toBe("Robin");
    expect(firstName("RanaHF")).toBe("RanaHF");
    expect(firstName("")).toBe("");
  });
});
