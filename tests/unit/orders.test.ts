import { describe, expect, test } from "vitest";
import { parseOrderInput } from "@/modules/orders/validation";

const base = { name: " Rahim ", phone: "+8801711111111", email: " Rahim@Example.com ", district: "Mirpur", address: "Road 1", pay: "cod" };

describe("parseOrderInput", () => {
  test("merges duplicate product/option lines", () => {
    const o = parseOrderInput({ ...base, items: [{ id: 1, qty: 1 }, { id: 1, qty: 2 }, { id: 1, variantId: 4, qty: 1 }] });
    expect(o.lines).toEqual([{ id: 1, vid: 0, q: 3 }, { id: 1, vid: 4, q: 1 }]);
  });
  test("drops silly quantities and ids", () => {
    const o = parseOrderInput({ ...base, items: [{ id: 1, qty: 100 }, { id: 0, qty: 1 }, { id: 2, qty: 0 }, { id: 3, qty: 2.9 }] });
    expect(o.lines).toEqual([{ id: 3, vid: 0, q: 2 }]);
  });
  test("caps the cart at 30 lines", () => {
    const items = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, qty: 1 }));
    expect(parseOrderInput({ ...base, items }).lines).toHaveLength(30);
  });
  test("area defaults to dhaka", () => {
    expect(parseOrderInput({ ...base, area: "mars" }).area).toBe("dhaka");
    expect(parseOrderInput({ ...base, area: "outside" }).area).toBe("outside");
  });
  test("cleans fields", () => {
    const o = parseOrderInput({ ...base, trx: " 9a7b6c ", pay: "paypal" });
    expect(o).toMatchObject({ name: "Rahim", phone: "01711111111", email: "rahim@example.com", trx: "9A7B6C", pay: "" });
  });
  test("bad phone becomes empty", () => {
    expect(parseOrderInput({ ...base, phone: "123" }).phone).toBe("");
  });
});
