import { describe, expect, test } from "vitest";
import type { PublicProduct } from "@/modules/products/types";
import { priceOf, sortProducts } from "@/modules/shop/sort";

const p = (name: string, price: number | string, extra: Partial<PublicProduct> = {}): PublicProduct => ({ name, category: "Parts", price, qty: 1, img: "", ...extra });
const names = (l: PublicProduct[]) => l.map((x) => x.name);

describe("shop sorting", () => {
  const list = [
    p("Chain", 900),
    p("Helmet", "On request"),
    p("Gloves", 1500, { featured: true }),
    p("Oil", 0, { variants: [{ id: 1, color: "", version: "1L", label: "1L", price: 650, qty: 3, img: "" }, { id: 2, color: "", version: "4L", label: "4L", price: 400, qty: 0, img: "" }] }),
  ];

  test("a product with options is priced by its cheapest option; text prices have none", () => {
    expect(priceOf(list[3])).toBe(400);
    expect(priceOf(list[1])).toBeNull();
  });
  test("featured first, otherwise the shop's own order", () => {
    expect(names(sortProducts(list, "featured"))).toEqual(["Gloves", "Chain", "Helmet", "Oil"]);
  });
  test("price both ways, with 'On request' always last", () => {
    expect(names(sortProducts(list, "price-asc"))).toEqual(["Oil", "Chain", "Gloves", "Helmet"]);
    expect(names(sortProducts(list, "price-desc"))).toEqual(["Gloves", "Chain", "Oil", "Helmet"]);
  });
  test("name A–Z and the input is not changed", () => {
    expect(names(sortProducts(list, "name"))).toEqual(["Chain", "Gloves", "Helmet", "Oil"]);
    expect(names(list)).toEqual(["Chain", "Helmet", "Gloves", "Oil"]);
  });
});
