import { expect, test } from "vitest";
import { isActiveLink } from "@/components/site/header/links";

test("Home is active only on the home page", () => {
  expect(isActiveLink("/", "/")).toBe(true);
  expect(isActiveLink("/", "/products")).toBe(false);
});

test("a section stays active on its sub-pages", () => {
  expect(isActiveLink("/products", "/products")).toBe(true);
  expect(isActiveLink("/products", "/products/12")).toBe(true);
  expect(isActiveLink("/products", "/products-old")).toBe(false);
});
