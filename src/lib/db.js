import { getEnv } from "./cf";

export const DEFAULT_SETTINGS = { deliveryDhaka: 60, deliveryOutside: 120, cod: true, bkash: "", nagad: "" };

export async function db() { return (await getEnv()).DB; }

const numOrNull = (x) => (x !== "" && x != null && !isNaN(x) ? Number(x) : null);
export const variantLabel = (v) => [v.color, v.version].filter(Boolean).join(" · ");

export const toProduct = (r) => ({
  id: r.id, name: r.name, category: r.category, qty: r.qty, img: r.img, desc: r.description,
  price: r.price !== "" && r.price != null && !isNaN(r.price) ? Number(r.price) : r.price ?? "",
});

export async function allVariants() {
  try { return (await (await db()).prepare("SELECT * FROM variants ORDER BY id").all()).results; } catch { return []; }
}

// withCost = true is for the admin only. Never send cost to the public site.
export async function listProducts({ withCost = false } = {}) {
  const d = await db();
  const [{ results: ps }, vs] = await Promise.all([d.prepare("SELECT * FROM products ORDER BY id DESC").all(), allVariants()]);
  const by = new Map();
  for (const v of vs) { if (!by.has(v.product_id)) by.set(v.product_id, []); by.get(v.product_id).push(v); }
  return ps.map((r) => {
    const p = toProduct(r), list = by.get(r.id) || [];
    if (withCost) p.cost = r.cost || 0;
    p.variants = list.map((v) => {
      const o = { id: v.id, color: v.color, version: v.version, label: variantLabel(v), price: numOrNull(v.price) ?? p.price, qty: v.qty, img: v.img || "" };
      if (withCost) { o.ownPrice = v.price ?? ""; o.cost = v.cost; }
      return o;
    });
    if (list.length) p.qty = list.reduce((s, v) => s + v.qty, 0); // total across variants
    return p;
  });
}

export async function syncVariants(d, productId, list) {
  const { results } = await d.prepare("SELECT id FROM variants WHERE product_id=?").bind(productId).all();
  const have = results.map((r) => r.id), keep = list.map((v) => v.id).filter(Boolean);
  const ops = have.filter((id) => !keep.includes(id)).map((id) => d.prepare("DELETE FROM variants WHERE id=?").bind(id));
  for (const v of list) {
    const f = [v.color, v.version, v.price, v.cost, v.qty, v.img];
    ops.push(v.id && have.includes(v.id)
      ? d.prepare("UPDATE variants SET color=?,version=?,price=?,cost=?,qty=?,img=? WHERE id=?").bind(...f, v.id)
      : d.prepare("INSERT INTO variants (color,version,price,cost,qty,img,product_id) VALUES (?,?,?,?,?,?,?)").bind(...f, productId));
  }
  if (ops.length) await d.batch(ops);
}

export async function getSettings() {
  const { results } = await (await db()).prepare("SELECT key, value FROM settings").all();
  const m = Object.fromEntries(results.map((r) => [r.key, r.value]));
  const num = (v, d) => (v != null && v !== "" && !isNaN(v) ? Number(v) : d);
  return {
    deliveryDhaka: num(m.deliveryDhaka, DEFAULT_SETTINGS.deliveryDhaka),
    deliveryOutside: num(m.deliveryOutside, DEFAULT_SETTINGS.deliveryOutside),
    cod: m.cod != null ? m.cod === "1" || m.cod === "true" : true,
    bkash: m.bkash || "", nagad: m.nagad || "",
  };
}

export async function saveSettings(s) {
  const d = await db();
  const put = d.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
  await d.batch(Object.entries(s).map(([k, v]) => put.bind(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v))));
}
