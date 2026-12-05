import { describe, expect, test } from "vitest";
import { bookingConfirmedEmail, bookingEmails, messageEmails, orderPlacedEmails, orderStatusEmail } from "@/modules/email/templates";
import type { Order } from "@/modules/orders/types";

const order: Order = {
  id: 1, orderNo: "PS-1001", name: "Rahim <b>Uddin</b>", phone: "01711111111", email: "rahim@example.com", area: "dhaka", district: "Mirpur",
  address: "House 5", note: "", items: [{ id: 3, variantId: 2, name: "Full-face helmet", variant: "L", price: 6500, cost: 4800, qty: 1 }],
  delivery: 60, total: 6560, pay: "cod", trx: "", status: "pending", created_at: "2026-12-05 10:00:00",
};

describe("order emails", () => {
  const { customer, shop } = orderPlacedEmails(order, "shop@example.com");
  test("customer gets a confirmation with the order number, items and total", () => {
    expect(customer.to).toBe("rahim@example.com");
    expect(customer.subject).toContain("PS-1001");
    expect(customer.text).toContain("Full-face helmet (L) × 1");
    expect(customer.text).toContain("৳6,560");
  });
  test("the shop gets an alert it can reply to", () => {
    expect(shop.to).toBe("shop@example.com");
    expect(shop.replyTo).toBe("rahim@example.com");
    expect(shop.subject).toContain("New order PS-1001");
  });
  test("what customers typed is escaped in the HTML", () => {
    expect(customer.html).not.toContain("<b>Uddin</b>");
    expect(customer.html).toContain("&lt;b&gt;Uddin&lt;/b&gt;");
  });
  test("status update", () => {
    const m = orderStatusEmail({ ...order, status: "shipped" });
    expect(m?.subject).toBe("Your order PS-1001 is on the way");
    expect(orderStatusEmail({ ...order, email: "" })).toBeNull();
  });
});

describe("booking and message emails", () => {
  test("booking", () => {
    const { customer, shop } = bookingEmails({ name: "Karim", phone: "01822222222", email: "karim@example.com", bike: "R15", service: "Wash & detailing", date: "2026-12-10", details: "" }, "shop@example.com");
    expect(customer.subject).toContain("Wash & detailing");
    expect(shop.replyTo).toBe("karim@example.com");
    expect(shop.text).toContain("R15");
  });
  test("message with a topic", () => {
    const { customer, shop } = messageEmails({ name: "Sara", email: "sara@example.com", phone: "", message: "Is it still available?", topic: "Used bike: Yamaha R15 V3" }, "shop@example.com");
    expect(shop.subject).toBe("Used bike: Yamaha R15 V3 – from Sara");
    expect(shop.text).toContain("Is it still available?");
    expect(customer.to).toBe("sara@example.com");
  });
});

describe("booking confirmed email", () => {
  const b = { id: 1, status: "confirmed" as const, created_at: "2026-12-05 10:00:00", name: "Karim", phone: "01822222222", email: "karim@example.com", bike: "R15", service: "Wash & detailing", date: "2099-01-08", details: "" };
  test("names the service and the day", () => {
    const m = bookingConfirmedEmail(b);
    expect(m.subject).toBe("Your booking is confirmed – Wash & detailing");
    expect(m.to).toBe("karim@example.com");
    expect(m.text).toContain("Thu, 8 Jan 2099");
  });
  test("no date: we call to fix the day", () => {
    expect(bookingConfirmedEmail({ ...b, date: "" }).text).toContain("We will call you to fix the day");
  });
});
