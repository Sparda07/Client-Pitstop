import { json, requireUser } from "@/lib/auth";
import { db, getSettings, variantLabel } from "@/lib/db";
import { clean, normPhone } from "@/lib/validate";

const bad = (m) => json({ error: m }, 400);

const mapOrder = (r) => ({
  id: r.id, orderNo: r.order_no, name: r.name, phone: r.phone, area: r.area, district: r.district, address: r.address,
  note: r.note, items: JSON.parse(r.items || "[]"), delivery: r.delivery, total: r.total, pay: r.pay, trx: r.trx,
  status: r.status, created_at: r.created_at,
});

// Admin: list orders
export async function GET(req) {
  const a = await requireUser(req); if (a.error) return a.error;
  const { results } = await (await db()).prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 300").all();
  return json(results.map(mapOrder));
}

// Public: place an order. Prices, stock and delivery are always read from the database, never trusted from the browser.
export async function POST(req) {
  const b = await req.json().catch(() => null);
  if (!b) return bad("Bad request");
  if (b.website) return json({ orderNo: "PS-1000", delivery: 0, total: 0 }); // hidden bot trap: look successful, save nothing

  const name = clean(b.name, 80), district = clean(b.district, 80), address = clean(b.address, 300), note = clean(b.note, 300);
  const phone = normPhone(b.phone), area = b.area === "outside" ? "outside" : "dhaka";
  const pay = ["cod", "bkash", "nagad"].includes(b.pay) ? b.pay : "";
  const trx = clean(b.trx, 40).toUpperCase();
  if (!name || !district || !address || !pay) return bad("Please fill in all required fields");
  if (!phone) return bad("Enter a valid mobile number like 01XXXXXXXXX");

  const want = new Map(); // "productId-variantId" -> { id, vid, q }
  for (const i of Array.isArray(b.items) ? b.items.slice(0, 30) : []) {
    const id = Number(i.id), vid = Number(i.variantId) || 0, q = Math.floor(Number(i.qty));
    if (!(id > 0 && q > 0 && q < 100)) continue;
    const k = id + "-" + vid;
    want.set(k, { id, vid, q: (want.get(k)?.q || 0) + q });
  }
  if (!want.size) return bad("Your cart is empty");

  const s = await getSettings();
  if ((pay === "cod" && !s.cod) || (pay === "bkash" && !s.bkash) || (pay === "nagad" && !s.nagad)) return bad("That payment method is not available");
  if (pay !== "cod" && !/^[A-Z0-9]{6,20}$/.test(trx)) return bad("Enter the Transaction ID (TrxID) from your payment");

  const d = await db();
  if (pay !== "cod") {
    const dup = await d.prepare("SELECT 1 x FROM orders WHERE trx=? AND status!='cancelled' LIMIT 1").bind(trx).first();
    if (dup) return bad("This Transaction ID was already used");
  }
  const ids = [...new Set([...want.values()].map((w) => w.id))];
  const marks = ids.map(() => "?").join(",");
  const { results } = await d.prepare(`SELECT * FROM products WHERE id IN (${marks})`).bind(...ids).all();
  const vrows = await d.prepare(`SELECT * FROM variants WHERE product_id IN (${marks})`).bind(...ids).all().then((r) => r.results).catch(() => []);
  const items = [];
  let subtotal = 0;
  for (const { id, vid, q } of want.values()) {
    const p = results.find((r) => r.id === id);
    if (!p) return bad("An item in your cart is no longer available");
    const pv = vrows.filter((v) => v.product_id === id);
    let price = Number(p.price), have = p.qty, cost = p.cost || 0, variant = "", variantId = 0;
    if (pv.length) {
      const v = pv.find((x) => x.id === vid);
      if (!v) return bad(`Please choose an option for "${p.name}"`);
      if (v.price !== "" && v.price != null && !isNaN(v.price)) price = Number(v.price);
      have = v.qty; cost = v.cost ?? cost; variant = variantLabel(v); variantId = v.id;
    }
    const label = p.name + (variant ? " (" + variant + ")" : "");
    if (!(price > 0)) return bad(`"${label}" cannot be ordered online`);
    if (have <= 0) return bad(`"${label}" is out of stock`);
    if (have < q) return bad(`Only ${have} left of "${label}"`);
    items.push({ id, variantId, name: p.name, variant, price, cost, qty: q });
    subtotal += price * q;
  }
  const delivery = area === "dhaka" ? s.deliveryDhaka : s.deliveryOutside, total = subtotal + delivery;

  const r = await d.prepare("INSERT INTO orders (order_no,name,phone,area,district,address,note,items,delivery,total,pay,trx,status) VALUES ('',?,?,?,?,?,?,?,?,?,?,?,'pending')")
    .bind(name, phone, area, district, address, note, JSON.stringify(items), delivery, total, pay, pay === "cod" ? "" : trx).run();
  const orderNo = "PS-" + (1000 + r.meta.last_row_id);
  await d.prepare("UPDATE orders SET order_no=? WHERE id=?").bind(orderNo, r.meta.last_row_id).run();
  return json({ orderNo, delivery, total });
}
