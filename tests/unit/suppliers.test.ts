import { expect, test } from "vitest";
import { parseSupplierInput } from "@/modules/suppliers/validation";

test("supplier logo must be our own photo or https, and showOnSite is a yes/no", () => {
  expect(parseSupplierInput({ name: "Motul", logo: "/img/motul.png", showOnSite: 1 })).toMatchObject({ logo: "/img/motul.png", showOnSite: true });
  expect(parseSupplierInput({ name: "X", logo: "javascript:alert(1)" })).toMatchObject({ logo: "", showOnSite: false });
});
