import { describe, expect, test } from "vitest";
import { findLine, reconcileCart } from "@/modules/cart/lines";
import type { PublicProduct } from "@/modules/products/types";

const products: PublicProduct[] = [
  { id: 1, name: "Helmet", category: "H", price: 6500, qty: 5, img: "/h.jpg", variants: [{ id: 3, color: "Red", version: "", label: "Red", price: 6900, qty: 2, img: "" }] },
  { id: 4, name: "Oil", category: "O", price: 1100, qty: 30, img: "", variants: [] },
  { id: 6, name: "Bike", category: "Bikes", price: "", qty: 1, img: "", variants: [] },
];

describe("cart lines", () => {
  test("finds an option line", () => {
    expect(findLine(products, "1-3")).toMatchObject({ name: "Helmet (Red)", price: 6900, max: 2, img: "/h.jpg", vid: 3 });
  });
  test("a product with options needs a valid option", () => {
    expect(findLine(products, "1-0")).toBeNull();
  });
  test("an old saved cart is capped at stock and loses unpriced or missing items", () => {
    expect(reconcileCart({ "1-3": 99, "4-0": 2, "6-0": 1, "9-0": 1 }, products)).toEqual({ "1-3": 2, "4-0": 2 });
  });
  test("unchanged cart keeps its identity", () => {
    const c = { "4-0": 2 };
    expect(reconcileCart(c, products)).toBe(c);
  });
});
