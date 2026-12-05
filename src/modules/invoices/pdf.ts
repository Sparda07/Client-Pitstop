// Draws an invoice as an A4 PDF with pdf-lib (pure JS: runs on Vercel and Cloudflare Workers).
// @pdf-lib/fontkit expects the global `regeneratorRuntime`; load it first.
import "regenerator-runtime/runtime";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { SITE } from "@/config/site";
import type { Order } from "@/modules/orders/types";
import { loadInvoiceAssets, type InvoiceAssets } from "./assets";
import { invoiceData, type InvoiceData, type InvoiceStamp } from "./data";

const W = 595.28, H = 841.89, M = 40;
const BLACK = rgb(0.07, 0.07, 0.07), GREY = rgb(0.4, 0.4, 0.4), LIGHT = rgb(0.87, 0.87, 0.87), HEAD = rgb(0.945, 0.945, 0.945);
const BRAND = rgb(253 / 255, 190 / 255, 10 / 255);
const STAMP: Record<InvoiceStamp, ReturnType<typeof rgb>> = { PAID: rgb(0.12, 0.62, 0.33), UNPAID: rgb(0.85, 0.47, 0.02), CANCELLED: rgb(0.91, 0.15, 0.17) };
// table columns: # | item | qty | price | amount (right edges for numbers)
const COL = { n: M, item: M + 24, itemW: 250, qty: 392, price: 472, amount: W - M };

const tk = (n: number) => "৳" + Number(n || 0).toLocaleString("en-IN");

interface Ctx {
  doc: PDFDocument;
  page: PDFPage;
  y: number;
  reg: PDFFont;
  bold: PDFFont;
  clean: (s: string) => string;
}

/** Keeps only characters the font can draw ("?" for the rest, invisible joiners dropped), so drawing never throws. */
function cleaner(font: PDFFont): (s: string) => string {
  const ok = new Set(font.getCharacterSet());
  return (s) =>
    Array.from(String(s ?? ""))
      .map((ch) => {
        const cp = ch.codePointAt(0)!;
        if (ok.has(cp)) return ch;
        if (cp === 0x200d || (cp >= 0xfe00 && cp <= 0xfe0f)) return "";
        return /\s/.test(ch) ? " " : "?";
      })
      .join("");
}

/** Splits text into lines that fit `width`; very long words are broken. */
function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (let word of para.split(/\s+/).filter(Boolean)) {
      while (font.widthOfTextAtSize(word, size) > width) {
        let cut = word.length - 1;
        while (cut > 1 && font.widthOfTextAtSize(word.slice(0, cut), size) > width) cut--;
        if (line) lines.push(line), (line = "");
        lines.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      const next = line ? line + " " + word : word;
      if (font.widthOfTextAtSize(next, size) > width && line) lines.push(line), (line = word);
      else line = next;
    }
    lines.push(line);
  }
  return lines;
}

const text = (c: Ctx, s: string, x: number, y: number, size = 10, font = c.reg, color = BLACK) => c.page.drawText(c.clean(s), { x, y, size, font, color });
const right = (c: Ctx, s: string, xRight: number, y: number, size = 10, font = c.reg, color = BLACK) => {
  const t = c.clean(s);
  c.page.drawText(t, { x: xRight - font.widthOfTextAtSize(t, size), y, size, font, color });
};

function footer(c: Ctx, n: number, of: number) {
  const line = c.clean(`Thank you for shopping with ${SITE.name} · ${SITE.hours}`);
  const size = 8;
  c.page.drawLine({ start: { x: M, y: 44 }, end: { x: W - M, y: 44 }, thickness: 0.5, color: LIGHT });
  c.page.drawText(line, { x: M, y: 30, size, font: c.reg, color: GREY });
  if (of > 1) right(c, `Page ${n} of ${of}`, W - M, 30, size, c.reg, GREY);
}

function tableHead(c: Ctx) {
  c.page.drawRectangle({ x: M, y: c.y - 22, width: W - 2 * M, height: 22, color: HEAD });
  const y = c.y - 15;
  text(c, "#", COL.n + 4, y, 8.5, c.bold, GREY);
  text(c, "ITEM", COL.item, y, 8.5, c.bold, GREY);
  right(c, "QTY", COL.qty, y, 8.5, c.bold, GREY);
  right(c, "PRICE", COL.price, y, 8.5, c.bold, GREY);
  right(c, "AMOUNT", COL.amount - 4, y, 8.5, c.bold, GREY);
  c.y -= 22;
}

function newPage(c: Ctx) {
  c.page = c.doc.addPage([W, H]);
  c.y = H - M;
}

/** Shop block, title, number, date, stamp and the yellow bar. */
async function header(c: Ctx, d: InvoiceData, a: InvoiceAssets) {
  let left = H - M;
  if (a.logo) {
    try {
      const img = await c.doc.embedPng(a.logo);
      // the logo has white lettering, so it sits on a small black badge
      const s = Math.min(140 / img.width, 34 / img.height), w = img.width * s, h = img.height * s;
      c.page.drawRectangle({ x: M, y: left - h - 16, width: w + 24, height: h + 16, color: BLACK });
      c.page.drawImage(img, { x: M + 12, y: left - h - 8, width: w, height: h });
      left -= h + 16 + 12;
    } catch {
      /* a broken logo file never stops the invoice */
    }
  }
  text(c, SITE.name, M, left - 12, 14, c.bold);
  left -= 26;
  for (const l of [SITE.tagline, ...wrap(c.clean(SITE.address), c.reg, 8.5, 280), `${SITE.phone1} · ${SITE.phone2}`, SITE.email]) {
    text(c, l, M, left, 8.5, c.reg, GREY);
    left -= 12;
  }

  let r = H - M - 24;
  right(c, "INVOICE", W - M, r, 26, c.bold);
  r -= 22;
  right(c, `No. ${d.number}`, W - M, r, 10.5, c.bold);
  r -= 15;
  right(c, `Date: ${d.date}`, W - M, r, 10, c.reg, GREY);
  r -= 30;
  const color = STAMP[d.stamp], size = 11, tw = c.bold.widthOfTextAtSize(d.stamp, size);
  c.page.drawRectangle({ x: W - M - tw - 20, y: r - 6, width: tw + 20, height: 22, borderColor: color, borderWidth: 1.5 });
  right(c, d.stamp, W - M - 10, r + 1, size, c.bold, color);
  r -= 14;

  c.y = Math.min(left, r) - 10;
  c.page.drawRectangle({ x: M, y: c.y - 4, width: W - 2 * M, height: 4, color: BRAND });
  c.y -= 26;
}

/** Bill to / payment columns. */
function parties(c: Ctx, d: InvoiceData) {
  const block = (title: string, lines: string[], x: number, width: number) => {
    let y = c.y;
    text(c, title, x, y, 8, c.bold, GREY);
    y -= 15;
    lines.forEach((l, i) =>
      wrap(c.clean(l), i ? c.reg : c.bold, 10, width).forEach((w) => {
        text(c, w, x, y, 10, i ? c.reg : c.bold);
        y -= 14;
      }),
    );
    return y;
  };
  const a = block("BILL TO", d.billTo, M, 250);
  const b = block("PAYMENT", d.payment, 330, W - M - 330);
  c.y = Math.min(a, b) - 14;
}

export async function renderInvoicePdf(d: InvoiceData, a: InvoiceAssets): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Invoice ${d.number}`);
  doc.setAuthor(SITE.name);
  doc.setCreator(SITE.name);
  const reg = await doc.embedFont(a.regular, { subset: true });
  const bold = await doc.embedFont(a.bold, { subset: true });
  const c: Ctx = { doc, page: doc.addPage([W, H]), y: H - M, reg, bold, clean: cleaner(reg) };

  await header(c, d, a);
  parties(c, d);
  tableHead(c);

  const bottom = 64;
  for (const r of d.rows) {
    const lines = wrap(c.clean(r.item), reg, 10, COL.itemW);
    const h = lines.length * 13 + 12;
    if (c.y - h < bottom) {
      newPage(c);
      tableHead(c);
    }
    const top = c.y - 16;
    text(c, String(r.n), COL.n + 4, top, 10, reg, GREY);
    lines.forEach((l, i) => text(c, l, COL.item, top - i * 13, 10));
    right(c, String(r.qty), COL.qty, top, 10);
    right(c, tk(r.price), COL.price, top, 10);
    right(c, tk(r.amount), COL.amount - 4, top, 10);
    c.y -= h;
    c.page.drawLine({ start: { x: M, y: c.y }, end: { x: W - M, y: c.y }, thickness: 0.5, color: LIGHT });
  }

  // totals (and the note) stay together
  const noteLines = d.note ? wrap(c.clean("Note: " + d.note), reg, 9, 260) : [];
  if (c.y - 100 - noteLines.length * 12 < bottom) newPage(c);
  let y = c.y - 22;
  const sumX = 360;
  text(c, "Subtotal", sumX, y, 10, reg, GREY);
  right(c, tk(d.subtotal), COL.amount - 4, y, 10);
  y -= 17;
  text(c, "Delivery", sumX, y, 10, reg, GREY);
  right(c, tk(d.delivery), COL.amount - 4, y, 10);
  y -= 12;
  c.page.drawLine({ start: { x: sumX, y }, end: { x: W - M, y }, thickness: 1.5, color: BLACK });
  y -= 20;
  text(c, "Total", sumX, y, 13, bold);
  right(c, tk(d.total), COL.amount - 4, y, 13, bold);
  let ny = c.y - 22;
  for (const l of noteLines) {
    text(c, l, M, ny, 9, reg, GREY);
    ny -= 12;
  }

  const pages = doc.getPages();
  pages.forEach((p, i) => footer({ ...c, page: p }, i + 1, pages.length));
  return doc.save();
}

/** The invoice PDF of an order (fonts and logo come from the site at `origin`). */
export async function invoicePdfFor(o: Order, origin: string): Promise<Uint8Array> {
  return renderInvoicePdf(invoiceData(o), await loadInvoiceAssets(origin));
}
