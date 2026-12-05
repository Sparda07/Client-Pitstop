import { describe, expect, test } from "vitest";
import { clean, count, imgOk, money, normPhone, toId } from "@/lib/sanitize";

describe("sanitize", () => {
  test("normPhone accepts +880 and local forms", () => {
    expect(normPhone("+8801711111111")).toBe("01711111111");
    expect(normPhone("017-1111-1111")).toBe("01711111111");
  });
  test("normPhone rejects invalid operators", () => {
    expect(normPhone("01211111111")).toBe("");
    expect(normPhone("")).toBe("");
  });
  test("clean trims and cuts", () => {
    expect(clean("  abcdef ", 3)).toBe("abc");
    expect(clean(null, 5)).toBe("");
  });
  test("money rounds and floors at 0", () => {
    expect(money("12.6")).toBe(13);
    expect(money(-4)).toBe(0);
    expect(money("x")).toBe(0);
  });
  test("toId keeps only whole ids that fit the database", () => {
    expect(toId("12")).toBe(12);
    expect(toId(7)).toBe(7);
    expect(toId("abc")).toBe(0);
    expect(toId("1.5")).toBe(0);
    expect(toId(-3)).toBe(0);
    expect(toId(null)).toBe(0);
    expect(toId(2 ** 31)).toBe(0);
  });
  test("money and count stay inside the database integer range", () => {
    expect(money(1e12)).toBe(2147483647);
    expect(count("1e12")).toBe(2147483647);
  });
  test("imgOk allows uploaded /img/ photos, the site's own /images/ files and https", () => {
    expect(imgOk("/img/abc-1.jpg")).toBe("/img/abc-1.jpg");
    expect(imgOk("https://x.test/a.png")).toBe("https://x.test/a.png");
    expect(imgOk("javascript:alert(1)")).toBe("");
    expect(imgOk("/images/products/helmet.svg")).toBe("/images/products/helmet.svg");
    expect(imgOk("/images/../.env")).toBe("");
    expect(imgOk("/imagesx/a.jpg")).toBe("");
  });
});

import { normEmail } from "@/lib/sanitize";

describe("normEmail", () => {
  test("lower-cases and trims a valid address", () => {
    expect(normEmail("  Rahim.Uddin@Gmail.COM ")).toBe("rahim.uddin@gmail.com");
  });
  test("rejects anything that is not an email address", () => {
    expect(normEmail("rahim")).toBe("");
    expect(normEmail("a@b")).toBe("");
    expect(normEmail("a b@c.com")).toBe("");
    expect(normEmail("x@y.com\nBcc: z@w.com")).toBe("");
    expect(normEmail(undefined)).toBe("");
  });
});
