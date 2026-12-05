// The emails the site sends. Each one has an HTML version (shop colours) and a plain-text version.
// Everything a customer typed is escaped before it goes into the HTML.
import { SITE } from "@/config/site";
import { formatLong } from "@/lib/calendar";
import { taka } from "@/lib/format";
import type { Booking } from "@/modules/bookings/types";
import { PAY_LABEL } from "@/modules/orders/status";
import type { Order } from "@/modules/orders/types";

export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** where a reply goes (the customer, on emails to the shop) */
  replyTo?: string;
  /** files to attach, made only when the email is sent (e.g. the invoice PDF) */
  attach?: () => Promise<Attachment[]>;
}

export interface Attachment {
  filename: string;
  /** base64 */
  content: string;
}

type Row = [label: string, value: string];

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Builds one email from a heading, a short intro, label/value rows and an optional closing line. */
function build(to: string, subject: string, heading: string, intro: string, rows: Row[], outro = "", replyTo?: string): Email {
  const rowsHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 0;color:#777;font-size:13px;vertical-align:top;width:38%">${esc(k)}</td><td style="padding:8px 0;color:#111;font-size:14px;white-space:pre-line">${esc(v)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f2f2f2;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#000;padding:18px 24px;border-bottom:4px solid #fdbe0a"><span style="color:#fdbe0a;font-size:20px;font-weight:bold">${esc(SITE.name)}</span><span style="color:#aaa;font-size:12px;margin-left:8px">${esc(SITE.tagline)}</span></td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 8px;font-size:20px;color:#111">${esc(heading)}</h1>
<p style="margin:0 0 16px;color:#444;font-size:14px;line-height:1.6">${esc(intro)}</p>
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;border-bottom:1px solid #eee">${rowsHtml}</table>` : ""}
${outro ? `<p style="margin:16px 0 0;color:#444;font-size:14px;line-height:1.6">${esc(outro)}</p>` : ""}
</td></tr>
<tr><td style="padding:16px 24px;background:#fafafa;color:#888;font-size:12px;line-height:1.6">${esc(SITE.name)} · ${esc(SITE.address)}<br>${esc(SITE.phone1)} · ${esc(SITE.hours)}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [heading, "", intro, "", ...rows.map(([k, v]) => `${k}: ${v}`), ...(outro ? ["", outro] : []), "", `${SITE.name} · ${SITE.address} · ${SITE.phone1}`].join("\n");
  return { to, subject, html, text, ...(replyTo ? { replyTo } : {}) };
}

const itemLines = (o: Order) => o.items.map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ""} × ${i.qty} – ${taka(i.price * i.qty)}`).join("\n");
const area = (o: Order) => (o.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka");
const payText = (o: Order) => (PAY_LABEL[o.pay] || o.pay) + (o.pay !== "cod" && o.trx ? ` (TrxID ${o.trx})` : "");

/** A new order: confirmation to the customer and an alert to the shop. */
export function orderPlacedEmails(o: Order, shopEmail: string): { customer: Email; shop: Email } {
  const rows: Row[] = [
    ["Order number", o.orderNo],
    ["Items", itemLines(o)],
    ["Delivery", `${taka(o.delivery)} (${area(o)})`],
    ["Total", taka(o.total)],
    ["Payment", payText(o)],
    ["Deliver to", `${o.name}\n${o.address}, ${o.district}\n${o.phone}`],
    ...(o.note ? ([["Note", o.note]] as Row[]) : []),
  ];
  const first = o.name.split(" ")[0] || o.name;
  return {
    customer: build(
      o.email,
      `We received your order ${o.orderNo}`,
      `Thank you, ${first}!`,
      o.pay === "cod"
        ? `We received your order ${o.orderNo}. Please keep ${taka(o.total)} ready for delivery – we will call you to confirm.`
        : `We received your order ${o.orderNo}. We will check your ${PAY_LABEL[o.pay] || o.pay} payment and confirm the order.`,
      rows,
      "You will get another email when your order is confirmed and when it is on the way.",
    ),
    shop: build(shopEmail, `New order ${o.orderNo} – ${taka(o.total)}`, `New order ${o.orderNo}`, `${o.name} placed an order on the website.`, [...rows, ["Email", o.email]], "Open the admin to confirm it.", o.email || undefined),
  };
}

const STATUS_TEXT: Record<string, [subject: string, line: string]> = {
  confirmed: ["Your order {no} is confirmed", "Good news – your order is confirmed and we are getting it ready."],
  shipped: ["Your order {no} is on the way", "Your order has left the shop and is on its way to you."],
  delivered: ["Your order {no} was delivered", "Your order was delivered. Thank you for shopping with us!"],
  cancelled: ["Your order {no} was cancelled", "Your order was cancelled. If this is a surprise, please contact us."],
};

/** Status update for the customer, or null when there is nothing to send (no email, or pending). */
export function orderStatusEmail(o: Order): Email | null {
  const t = STATUS_TEXT[o.status];
  if (!o.email || !t) return null;
  return build(o.email, t[0].replace("{no}", o.orderNo), t[0].replace("{no}", o.orderNo), t[1], [
    ["Order number", o.orderNo],
    ["Items", itemLines(o)],
    ["Total", taka(o.total)],
  ]);
}

export interface BookingRequest {
  name: string;
  phone: string;
  email: string;
  bike: string;
  service: string;
  /** "YYYY-MM-DD" or "" */
  date: string;
  details: string;
}

/** A service booking: confirmation to the customer and the booking to the shop. */
export function bookingEmails(b: BookingRequest, shopEmail: string): { customer: Email; shop: Email } {
  const rows: Row[] = [
    ["Service", b.service],
    ["Bike", b.bike],
    ["Preferred date", b.date || "Any day"],
    ["Name", b.name],
    ["Phone", b.phone],
    ...(b.details ? ([["Details", b.details]] as Row[]) : []),
  ];
  return {
    customer: build(b.email, `Booking request received – ${b.service}`, "We got your booking request", "Thanks! We will contact you to confirm the day and time.", rows, `Opening hours: ${SITE.hours}.`),
    shop: build(shopEmail, `New booking: ${b.service} – ${b.name}`, "New service booking", `${b.name} booked a service on the website.`, [...rows, ["Email", b.email]], "Reply to this email to answer the customer.", b.email),
  };
}

/** The shop confirmed a booking: tell the customer. */
export function bookingConfirmedEmail(b: Booking): Email {
  const when = b.date ? `We expect you on ${formatLong(b.date)}.` : "We will call you to fix the day.";
  return build(
    b.email,
    `Your booking is confirmed – ${b.service}`,
    "Your booking is confirmed",
    `Thanks, ${b.name.split(" ")[0] || b.name}! ${when}`,
    [
      ["Service", b.service],
      ["Bike", b.bike],
      ["Day", b.date ? formatLong(b.date) : "To be fixed by phone"],
    ],
    `Opening hours: ${SITE.hours}. Need to change it? Call ${SITE.phone1}.`,
  );
}

export interface Message {
  name: string;
  email: string;
  phone: string;
  message: string;
  /** what it is about, e.g. "Used bike: Yamaha R15 V3"; "" = general question */
  topic: string;
}

/** A message from the contact form (or a question about a bike/product): to the shop, with a copy to the customer. */
export function messageEmails(m: Message, shopEmail: string): { customer: Email; shop: Email } {
  const about = m.topic || "Website message";
  const rows: Row[] = [
    ...(m.topic ? ([["About", m.topic]] as Row[]) : []),
    ["Message", m.message],
    ["Name", m.name],
    ...(m.phone ? ([["Phone", m.phone]] as Row[]) : []),
  ];
  return {
    customer: build(m.email, `We got your message – ${SITE.name}`, "Thanks for your message", "We received it and will reply by email soon.", rows),
    shop: build(shopEmail, `${about} – from ${m.name}`, about, `${m.name} sent a message from the website.`, [...rows, ["Email", m.email]], "Reply to this email to answer the customer.", m.email),
  };
}
