// Order rules: what can be ordered, what it costs, and how stock moves when the status changes.
import { and, eq, inArray, ne } from "drizzle-orm";
import { getDb, runBatch } from "@/db/client";
import { orders, products, variants } from "@/db/schema";
import { HttpError } from "@/lib/http";
import { sendLater, shopInbox, toBase64 } from "@/modules/email/send";
import { orderPlacedEmails, orderStatusEmail, type Email } from "@/modules/email/templates";
import { invoicePdfFor } from "@/modules/invoices/pdf";
import { optionPrice, variantLabel } from "@/modules/products/helpers";
import { getSettings } from "@/modules/settings/repository";
import { adjustStock, stocksOf, toOrder } from "./repository";
import { TAKES_STOCK, isOrderStatus } from "./status";
import type { Order, OrderItem } from "./types";
import { parseOrderInput } from "./validation";

const bad = (message: string) => new HttpError(400, message);

/** Adds the order's invoice PDF to an email (made when the email is sent; needs the site's origin for the font). */
const withInvoice = (m: Email, o: Order, origin: string): Email =>
  origin ? { ...m, attach: async () => [{ filename: `Invoice-${o.orderNo}.pdf`, content: toBase64(await invoicePdfFor(o, origin)) }] } : m;

/**
 * Places an order from the public checkout.
 * Prices, stock and delivery are always read from the database, never trusted from the browser.
 */
export async function placeOrder(b: Record<string, unknown>, origin = ""): Promise<{ orderNo: string; delivery: number; total: number }> {
  if (b.website) return { orderNo: "PS-1000", delivery: 0, total: 0 }; // hidden bot trap: look successful, save nothing

  const input = parseOrderInput(b);
  const { name, phone, email, area, district, address, note, pay, trx, lines } = input;
  if (!name || !district || !address || !pay) throw bad("Please fill in all required fields");
  if (!phone) throw bad("Enter a valid mobile number like 01XXXXXXXXX");
  if (!email) throw bad("Enter a valid email address – we send your order confirmation there");
  if (!lines.length) throw bad("Your cart is empty");

  const s = await getSettings();
  if ((pay === "cod" && !s.cod) || (pay === "bkash" && !s.bkash) || (pay === "nagad" && !s.nagad)) throw bad("That payment method is not available");
  if (pay !== "cod" && !/^[A-Z0-9]{6,20}$/.test(trx)) throw bad("Enter the Transaction ID (TrxID) from your payment");

  const db = await getDb();
  if (pay !== "cod") {
    const [used] = await db.select({ id: orders.id }).from(orders).where(and(eq(orders.trx, trx), ne(orders.status, "cancelled"))).limit(1);
    if (used) throw bad("This Transaction ID was already used");
  }

  const ids = [...new Set(lines.map((l) => l.id))];
  // One after another: parallel queries on one connection hang the Supabase pooler.
  const rows = await db.select().from(products).where(inArray(products.id, ids));
  const optionRows = await db.select().from(variants).where(inArray(variants.productId, ids));

  const items: OrderItem[] = [];
  let subtotal = 0;
  for (const { id, vid, q } of lines) {
    const p = rows.find((r) => r.id === id);
    if (!p) throw bad("An item in your cart is no longer available");
    const options = optionRows.filter((v) => v.productId === id);
    let price = Number(p.price), have = p.qty, cost = p.cost || 0, variant = "", variantId = 0;
    if (options.length) {
      const v = options.find((x) => x.id === vid);
      if (!v) throw bad(`Please choose an option for "${p.name}"`);
      price = optionPrice(v.price) ?? price;
      have = v.qty; cost = v.cost ?? cost; variant = variantLabel(v); variantId = v.id;
    }
    const label = p.name + (variant ? " (" + variant + ")" : "");
    if (!(price > 0)) throw bad(`"${label}" cannot be ordered online`);
    if (have <= 0) throw bad(`"${label}" is out of stock`);
    if (have < q) throw bad(`Only ${have} left of "${label}"`);
    items.push({ id, variantId, name: p.name, variant, price, cost, qty: q });
    subtotal += price * q;
  }
  const delivery = area === "dhaka" ? s.deliveryDhaka : s.deliveryOutside;
  const total = subtotal + delivery;

  const [{ id }] = await db
    .insert(orders)
    .values({ orderNo: "", name, phone, email, area, district, address, note, items, delivery, total, pay, trx: pay === "cod" ? "" : trx, status: "pending" })
    .returning({ id: orders.id });
  const orderNo = "PS-" + (1000 + id);
  const [saved] = await db.update(orders).set({ orderNo }).where(eq(orders.id, id)).returning();
  // Confirmation to the customer and an alert to the shop, sent after the response.
  const placed = toOrder(saved);
  const mail = orderPlacedEmails(placed, await shopInbox());
  sendLater(mail.shop, withInvoice(mail.customer, placed, origin));
  return { orderNo, delivery, total };
}

/**
 * Admin changes an order's status. Moving INTO confirmed/shipped/delivered takes the items out of stock;
 * moving back OUT (e.g. cancelled) puts them back.
 */
export async function changeOrderStatus(id: number, status: unknown, origin = ""): Promise<void> {
  if (!isOrderStatus(status)) throw bad("Unknown status");
  const db = await getDb();
  const [o] = await db.select({ status: orders.status, items: orders.items }).from(orders).where(eq(orders.id, id)).limit(1);
  if (!o) throw new HttpError(404, "Order not found");

  const items = o.items ?? [];
  const was = TAKES_STOCK.has(o.status), will = TAKES_STOCK.has(status);
  if (!was && will) {
    const stock = await stocksOf(db, items);
    for (const [n, i] of items.entries()) {
      const have = stock[n];
      if (have != null && have < i.qty) {
        throw new HttpError(409, `Not enough stock for ${i.name}${i.variant ? " (" + i.variant + ")" : ""} (${have} left)`);
      }
    }
  }
  const delta = !was && will ? -1 : was && !will ? 1 : 0;
  await runBatch(db, (tx) => [
    ...(delta ? items.map((i) => adjustStock(tx, i, delta * i.qty)) : []),
    tx.update(orders).set({ status }).where(eq(orders.id, id)),
  ]);
  // Tell the customer, when the status really changed.
  if (o.status !== status) {
    const [row] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (row) {
      const changed = toOrder(row);
      const mail = orderStatusEmail(changed);
      sendLater(mail && status === "delivered" ? withInvoice(mail, changed, origin) : mail);
    }
  }
}
