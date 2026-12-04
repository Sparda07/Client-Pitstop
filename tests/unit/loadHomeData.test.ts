import { describe, expect, test } from "vitest";
import { loadHomeData } from "@/modules/home/loadHomeData";
import { FALLBACK_PRODUCTS } from "@/config/site";

describe("loadHomeData", () => {
  test("falls back to the sample products when the database fails", async () => {
    const data = await loadHomeData(() => Promise.reject(new Error("db down")));
    expect(data.products).toBe(FALLBACK_PRODUCTS);
  });
  test("bookable services are the ones without a link", async () => {
    const data = await loadHomeData(async () => []);
    expect(data.bookable).toEqual(["Bike service & repair", "Modification & upgrade", "Wash & detailing"]);
    expect(data.products).toEqual([]);
  });
});
