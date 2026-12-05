import { describe, expect, test } from "vitest";
import { parseProductInput, parseVariantInputs } from "@/modules/products/validation";
import { parsePrice, variantLabel } from "@/modules/products/helpers";

describe("product input", () => {
  test("cleans and limits fields", () => {
    expect(parseProductInput({ name: " Helmet ", category: "Helmets", price: 6500, qty: "3.7", img: "/images/x.jpg", desc: "d", cost: "10.4" })).toEqual({
      name: "Helmet", category: "Helmets", price: "6500", qty: 3, img: "", description: "d", cost: 10, featured: false,
    });
  });
  test("variants need a colour or version and are capped at 60", () => {
    const list = parseVariantInputs([{ color: "Red", qty: 2, cost: "" }, { color: "", version: "" }, ...Array(70).fill({ version: "V" })]);
    expect(list[0]).toEqual({ id: 0, color: "Red", version: "", price: "", cost: null, qty: 2, img: "" });
    expect(list).toHaveLength(59);
  });
  test("non-array variants become empty", () => {
    expect(parseVariantInputs(undefined)).toEqual([]);
  });
});

describe("product helpers", () => {
  test("parsePrice", () => {
    expect(parsePrice("6500")).toBe(6500);
    expect(parsePrice("On request")).toBe("On request");
    expect(parsePrice("")).toBe("");
  });
  test("variantLabel joins colour and version", () => {
    expect(variantLabel({ color: "Red", version: "XL" })).toBe("Red · XL");
    expect(variantLabel({ color: "", version: "XL" })).toBe("XL");
  });
});
