import { describe, expect, test } from "vitest";
import { taka, takaAdmin, tel, wa, stockOf, adminStock } from "@/lib/format";

describe("format", () => {
  test("taka formats numbers in Indian grouping", () => {
    expect(taka(6500)).toBe("৳6,500");
    expect(taka(150000)).toBe("৳1,50,000");
  });
  test("taka passes text prices through", () => {
    expect(taka("On request")).toBe("On request");
  });
  test("takaAdmin shows No price for empty", () => {
    expect(takaAdmin("")).toBe("No price");
    expect(takaAdmin(500)).toBe("৳500");
  });
  test("tel strips spaces", () => {
    expect(tel("+880 1992 855 696")).toBe("tel:+8801992855696");
  });
  test("wa builds a WhatsApp link", () => {
    expect(wa("Hi there")).toBe("https://wa.me/8801992855696?text=Hi%20there");
  });
  test("stockOf (public site)", () => {
    expect(stockOf({ qty: 5 })).toEqual({ cls: "low", text: "Only few left" });
    expect(stockOf({ qty: 0 })).toEqual({ cls: "out", text: "Out of stock" });
    expect(stockOf({ qty: 6 })).toEqual({ cls: "in", text: "In stock" });
  });
  test("adminStock", () => {
    expect(adminStock({ qty: 5 })).toBe("low");
    expect(adminStock({ qty: 0 })).toBe("out");
    expect(adminStock({ qty: 6 })).toBe("in");
  });
});

import { km, waTo } from "@/lib/format";

describe("waTo / km", () => {
  test("WhatsApp link to a Bangladeshi mobile number in any common format", () => {
    expect(waTo("01711-111111", "Hi")).toBe("https://wa.me/8801711111111?text=Hi");
    expect(waTo("+880 1711 111111", "Hi")).toBe("https://wa.me/8801711111111?text=Hi");
  });
  test("falls back to the shop's WhatsApp when no number is given", () => {
    expect(waTo("", "Hi")).toBe("https://wa.me/8801992855696?text=Hi");
  });
  test("km readings", () => {
    expect(km(18500)).toBe("18,500 km");
  });
});
