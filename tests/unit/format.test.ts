import { describe, expect, test } from "vitest";
import { km, mailTo, taka, takaAdmin, tel, stockOf, adminStock } from "@/lib/format";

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
  test("mailTo builds an email link to the shop", () => {
    expect(mailTo("Order", "Hi there")).toBe("mailto:pitstop1216r@gmail.com?subject=Order&body=Hi%20there");
    expect(mailTo("Hello")).toBe("mailto:pitstop1216r@gmail.com?subject=Hello");
    expect(mailTo("Hi", "", "a@b.co")).toBe("mailto:a@b.co?subject=Hi");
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

describe("km", () => {
  test("km readings", () => {
    expect(km(18500)).toBe("18,500 km");
  });
});
