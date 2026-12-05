import { describe, expect, test } from "vitest";
import { FALLBACK_PRODUCTS } from "@/config/site";
import { bookableServices } from "@/modules/services/bookable";
import { loadShopProducts } from "@/modules/shop/loadShopProducts";

describe("loadShopProducts", () => {
  test("falls back to the sample products when the database fails", async () => {
    expect(await loadShopProducts(() => Promise.reject(new Error("db down")))).toBe(FALLBACK_PRODUCTS);
  });
  test("returns the database list when it works", async () => {
    expect(await loadShopProducts(async () => [])).toEqual([]);
  });
});

describe("bookableServices", () => {
  test("are the services without their own link", () => {
    expect(bookableServices()).toEqual(["Bike service & repair", "Modification & upgrade", "Wash & detailing"]);
  });
});
