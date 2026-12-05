import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, test } from "vitest";
import { invoiceData } from "@/modules/invoices/data";
import { renderInvoicePdf } from "@/modules/invoices/pdf";
import type { Order } from "@/modules/orders/types";

const order: Order = {
  id: 1, orderNo: "PS-1001", name: "Rahim Uddin", phone: "01711111111", email: "rahim@example.com", area: "dhaka", district: "Mirpur",
  address: "House 5, Road 2", note: "", items: [{ id: 3, variantId: 2, name: "Full-face helmet", variant: "L", price: 6500, cost: 4800, qty: 1 }],
  delivery: 60, total: 6560, pay: "cod", trx: "", status: "pending", created_at: "2026-12-05 10:00:00",
};
const assets = {
  regular: new Uint8Array(readFileSync("public/fonts/HindSiliguri-Regular.ttf")),
  bold: new Uint8Array(readFileSync("public/fonts/HindSiliguri-SemiBold.ttf")),
  logo: new Uint8Array(readFileSync("public/logo.png")),
};

describe("invoiceData", () => {
  test("stamp", () => {
    expect(invoiceData(order).stamp).toBe("UNPAID");
    expect(invoiceData({ ...order, status: "delivered" }).stamp).toBe("PAID");
    expect(invoiceData({ ...order, pay: "bkash", trx: "9A7B", status: "confirmed" }).stamp).toBe("PAID");
    expect(invoiceData({ ...order, pay: "bkash", trx: "9A7B", status: "pending" }).stamp).toBe("UNPAID");
    expect(invoiceData({ ...order, status: "cancelled" }).stamp).toBe("CANCELLED");
  });
  test("rows and totals", () => {
    const d = invoiceData(order);
    expect(d.number).toBe("PS-1001");
    expect(d.rows[0]).toEqual({ n: 1, item: "Full-face helmet (L)", qty: 1, price: 6500, amount: 6500 });
    expect(d.subtotal).toBe(6500);
    expect(d.total).toBe(6560);
    expect(invoiceData({ ...order, pay: "nagad", trx: "x1" }).payment).toContain("TrxID X1");
  });
  test("no empty bill-to line when the order has no email", () => {
    expect(invoiceData({ ...order, email: "" }).billTo).not.toContain("");
  });
});

describe("renderInvoicePdf", () => {
  test("a one-page PDF titled with the invoice number", async () => {
    const bytes = await renderInvoicePdf(invoiceData(order), assets);
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getTitle()).toBe("Invoice PS-1001");
    expect(doc.getPageCount()).toBe(1);
  });
  test("long orders continue on another page", async () => {
    const items = Array.from({ length: 40 }, (_, i) => ({ ...order.items[0], id: i + 10, name: "Very long product name ".repeat(4) + i }));
    const doc = await PDFDocument.load(await renderInvoicePdf(invoiceData({ ...order, items }), assets));
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(2);
  });
  test("characters the font lacks do not break it", async () => {
    await expect(renderInvoicePdf(invoiceData({ ...order, name: "Rahim 🏍️ Uddin", note: "Fragile ✓ 😀" }), { ...assets, logo: null })).resolves.toBeInstanceOf(Uint8Array);
  });
});
