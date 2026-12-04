// Printable A4 pages (invoice, customer sheet, purchase, supplier statement).
// Each opens in a new window and prints itself ("Save as PDF" works too).
// The page has its own small stylesheet because it is a separate window.
import { SITE } from "@/config/site";
import { formatDay } from "@/lib/dates";
import type { Customer } from "@/modules/customers/types";
import { PAY_LABEL, STATUS_LABEL } from "@/modules/orders/status";
import type { Order, OrderItem } from "@/modules/orders/types";
import type { Purchase, PurchaseItem } from "@/modules/purchases/types";
import type { Supplier } from "@/modules/suppliers/types";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const tk = (n: number) => "৳" + Number(n || 0).toLocaleString("en-IN");
const status = (s: string) => STATUS_LABEL[s as keyof typeof STATUS_LABEL] || s;
const today = () => formatDay(new Date().toISOString().slice(0, 10));

const CSS = `*{box-sizing:border-box}body{font:13px/1.5 Arial,Helvetica,sans-serif;color:#111;margin:0;padding:28px 34px}
.head{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #111;padding-bottom:12px;margin-bottom:18px}
.head h1{margin:0;font-size:24px}.head small{color:#555;display:block}.doc{text-align:right}.doc h2{margin:0;font-size:20px;letter-spacing:1px}
.two{display:flex;gap:30px;margin-bottom:16px}.two>div{flex:1}h3{margin:0 0 4px;font-size:11px;text-transform:uppercase;color:#666;letter-spacing:.6px}
table{width:100%;border-collapse:collapse;margin:8px 0}th{background:#f1f1f1;text-align:left;font-size:11px;text-transform:uppercase}
th,td{padding:7px 8px;border-bottom:1px solid #ddd}td.n,th.n{text-align:right;white-space:nowrap}
.tot td{border-top:2px solid #111;font-weight:bold;border-bottom:0}.sum{width:300px;margin-left:auto}.sum td{border:0;padding:3px 8px}
.sum .g td{border-top:2px solid #111;font-weight:bold;font-size:15px;padding-top:7px}.note{margin-top:22px;color:#555;font-size:12px}
.sig{display:flex;justify-content:space-between;margin-top:60px}.sig div{border-top:1px solid #111;padding-top:4px;width:180px;text-align:center;font-size:11px}
@media print{body{padding:0}@page{margin:14mm}}`;

function openPrintPage(title: string, docName: string, meta: string, body: string) {
  const w = window.open("", "_blank");
  if (!w) return alert("Please allow pop-ups for this site to print.");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>
  <div class="head"><div><h1>${esc(SITE.name)}</h1><small>${esc(SITE.tagline)}</small><small>${esc(SITE.address)}</small><small>${esc(SITE.phone1)} · ${esc(SITE.phone2)} · ${esc(SITE.email)}</small></div>
  <div class="doc"><h2>${esc(docName)}</h2>${meta}</div></div>${body}
  <script>onload=function(){setTimeout(function(){print()},250)}</script></body></html>`);
  w.document.close();
}

const metaRows = (...rows: [string, string][]) => rows.map(([k, v]) => `<small>${esc(k)}: <b>${esc(v)}</b></small>`).join("");
const itemName = (i: OrderItem | PurchaseItem) => esc(i.name) + (i.variant ? ` <span style="color:#666">(${esc(i.variant)})</span>` : "");
const itemsText = (items: (OrderItem | PurchaseItem)[]) =>
  items.map((i) => esc(i.name) + (i.variant ? " (" + esc(i.variant) + ")" : "") + " ×" + i.qty).join(", ");

/** Invoice for one order. */
export function printOrder(o: Order) {
  const sub = o.items.reduce((s, i) => s + i.price * i.qty, 0);
  const rows = o.items
    .map((i, k) => `<tr><td>${k + 1}</td><td>${itemName(i)}</td><td class="n">${i.qty}</td><td class="n">${tk(i.price)}</td><td class="n">${tk(i.price * i.qty)}</td></tr>`)
    .join("");
  openPrintPage(
    "Invoice " + o.orderNo,
    "INVOICE",
    metaRows(["Invoice no", o.orderNo], ["Date", formatDay(o.created_at)], ["Status", status(o.status)]),
    `<div class="two"><div><h3>Bill to</h3><b>${esc(o.name)}</b><br>${esc(o.phone)}<br>${esc(o.address)}, ${esc(o.district)}</div>
     <div><h3>Payment</h3>${esc(PAY_LABEL[o.pay] || o.pay)}${o.pay !== "cod" ? `<br>TrxID: ${esc(o.trx)}` : ""}<br>${o.area === "dhaka" ? "Inside Dhaka" : "Outside Dhaka"} delivery</div></div>
     <table><tr><th>#</th><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Amount</th></tr>${rows}</table>
     <table class="sum"><tr><td>Subtotal</td><td class="n">${tk(sub)}</td></tr><tr><td>Delivery</td><td class="n">${tk(o.delivery)}</td></tr><tr class="g"><td>Total</td><td class="n">${tk(o.total)}</td></tr></table>
     ${o.note ? `<p class="note">Note: ${esc(o.note)}</p>` : ""}<p class="note">Thank you for shopping with ${esc(SITE.name)}.</p>`,
  );
}

/** Customer sheet: contact details + every order. */
export function printCustomer(c: Customer) {
  const counted = c.orders.filter((o) => o.status !== "cancelled");
  const rows = c.orders
    .map((o) => `<tr><td>${esc(o.orderNo)}</td><td>${formatDay(o.created_at)}</td><td>${itemsText(o.items)}</td><td>${esc(status(o.status))}</td><td class="n">${tk(o.total)}</td></tr>`)
    .join("");
  openPrintPage(
    "Customer " + c.name,
    "CUSTOMER SHEET",
    metaRows(["Printed", today()]),
    `<div class="two"><div><h3>Customer</h3><b>${esc(c.name)}</b><br>${esc(c.phone)}<br>${esc(c.address)}, ${esc(c.district)}</div>
     <div><h3>Summary</h3>Orders: <b>${counted.length}</b><br>Total purchased: <b>${tk(c.spent)}</b><br>Customer since: ${formatDay(c.first)}</div></div>
     <table><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th class="n">Total</th></tr>${rows}
     <tr class="tot"><td colspan="4">Total (excluding cancelled)</td><td class="n">${tk(c.spent)}</td></tr></table>`,
  );
}

/** One purchase from a supplier, with signature lines. */
export function printPurchase(p: Purchase, s?: Supplier) {
  const rows = p.items
    .map((i, k) => `<tr><td>${k + 1}</td><td>${itemName(i)}</td><td class="n">${i.qty}</td><td class="n">${tk(i.cost)}</td><td class="n">${tk(i.cost * i.qty)}</td></tr>`)
    .join("");
  openPrintPage(
    "Purchase " + p.ref,
    "PURCHASE",
    metaRows(["Ref", p.ref], ["Date", formatDay(p.date)]),
    `<div class="two"><div><h3>Supplier</h3><b>${esc(p.supplier)}</b>${s ? `<br>${esc(s.phone)}<br>${esc(s.address)}` : ""}</div></div>
     <table><tr><th>#</th><th>Item</th><th class="n">Qty</th><th class="n">Unit cost</th><th class="n">Amount</th></tr>${rows}</table>
     <table class="sum"><tr><td>Total</td><td class="n">${tk(p.total)}</td></tr><tr><td>Paid</td><td class="n">${tk(p.paid)}</td></tr><tr class="g"><td>Due</td><td class="n">${tk(p.total - p.paid)}</td></tr></table>
     ${p.note ? `<p class="note">Note: ${esc(p.note)}</p>` : ""}<div class="sig"><div>Prepared by</div><div>Supplier signature</div></div>`,
  );
}

/** Supplier details + all purchases. */
export function printSupplier(s: Supplier, purchases: Purchase[]) {
  const rows = purchases
    .map((p) => `<tr><td>${esc(p.ref)}</td><td>${formatDay(p.date)}</td><td>${itemsText(p.items)}</td><td class="n">${tk(p.total)}</td><td class="n">${tk(p.paid)}</td><td class="n">${tk(p.total - p.paid)}</td></tr>`)
    .join("");
  const total = purchases.reduce((a, p) => a + p.total, 0);
  const paid = purchases.reduce((a, p) => a + p.paid, 0);
  openPrintPage(
    "Supplier " + s.name,
    "SUPPLIER STATEMENT",
    metaRows(["Printed", today()]),
    `<div class="two"><div><h3>Supplier</h3><b>${esc(s.name)}</b><br>${esc(s.phone)}${s.email ? "<br>" + esc(s.email) : ""}<br>${esc(s.address)}</div>
     <div><h3>Summary</h3>Purchases: <b>${purchases.length}</b><br>Total purchased: <b>${tk(total)}</b><br>Paid: ${tk(paid)}<br>Due: <b>${tk(total - paid)}</b></div></div>
     <table><tr><th>Ref</th><th>Date</th><th>Items</th><th class="n">Total</th><th class="n">Paid</th><th class="n">Due</th></tr>${rows}
     <tr class="tot"><td colspan="3">Total</td><td class="n">${tk(total)}</td><td class="n">${tk(paid)}</td><td class="n">${tk(total - paid)}</td></tr></table>`,
  );
}
