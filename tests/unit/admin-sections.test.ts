import { describe, expect, test } from "vitest";
import { searchAll } from "@/modules/admin/search";
import { sectionFromPath, SECTIONS, sectionsFor } from "@/modules/admin/sections";
import type { Order } from "@/modules/orders/types";

describe("sections", () => {
  test("path → section", () => {
    expect(sectionFromPath("/admin")).toBe("dashboard");
    expect(sectionFromPath("/admin/orders")).toBe("orders");
    expect(sectionFromPath("/admin/orders/")).toBe("orders");
    expect(sectionFromPath("/admin/nope")).toBe("dashboard");
    expect(SECTIONS.map((s) => s.key)).toEqual(["dashboard", "orders", "bookings", "products", "bikes", "customers", "suppliers", "reports", "settings", "team", "profile"]);
  });
  test("only a super admin sees Team", () => {
    expect(sectionsFor("super").map((s) => s.key)).toContain("team");
    expect(sectionsFor("admin").map((s) => s.key)).not.toContain("team");
    expect(sectionsFor("admin").map((s) => s.key)).toContain("profile");
  });
});

const o = (id: number, orderNo: string, name: string, phone: string): Order => ({
  id, orderNo, name, phone, email: name.toLowerCase() + "@x.co", area: "dhaka", district: "M", address: "A", note: "", items: [], delivery: 0, total: 100,
  pay: "cod", trx: "", status: "pending", created_at: "2026-12-05 10:00:00",
});
const data = {
  orders: [o(1, "PS-1001", "Rahim", "01711111111"), o(2, "PS-1002", "Rahim", "01711111111"), o(3, "PS-1003", "Karim", "01822222222")],
  products: [{ id: 9, name: "Full-face helmet", category: "Helmets" }],
  bikes: [{ id: 4, title: "Yamaha R15 V3", brand: "Yamaha" }],
};

describe("searchAll", () => {
  test("order number", () => {
    expect(searchAll("ps-1001", data)[0]).toMatchObject({ kind: "order", section: "orders", intent: { type: "findOrder", term: "PS-1001" } });
  });
  test("one customer per phone", () => {
    expect(searchAll("01711", data).filter((h) => h.kind === "customer")).toHaveLength(1);
  });
  test("products and bikes", () => {
    expect(searchAll("helmet", data)[0]).toMatchObject({ kind: "product", intent: { type: "editProduct", id: 9 } });
    expect(searchAll("r15", data)[0]).toMatchObject({ kind: "bike", intent: { type: "editBike", id: 4 } });
  });
  test("empty query", () => {
    expect(searchAll("  ", data)).toEqual([]);
  });
});
