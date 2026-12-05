// Behaviour contract for the HTTP API. Runs against a live server (npm run dev) with a local database.
// Written against the original JS code; the refactor must keep every assertion green.
import { beforeAll, describe, expect, test } from "vitest";
import { api, BASE_URL, login } from "./client";

const run = Date.now().toString(36);
const phone = "017" + String(Math.floor(10000000 + Math.random() * 89999999));
let cookie = "";

const variantName = `Smoke Variant ${run}`;
const plainName = `Smoke Plain ${run}`;
let variantProductId = 0;
let plainProductId = 0;
let redId = 0;
let blueId = 0;
let orderA = { id: 0, total: 0 };
let orderB = { id: 0, total: 0 };
let supplierId = 0;

const order = (items: unknown[], extra: Record<string, unknown> = {}) => ({
  name: "Smoke Tester", phone, email: "smoke@example.com", area: "dhaka", district: "Mirpur", address: "Road 1", note: "", pay: "cod", trx: "", website: "", items, ...extra,
});
const findOrderId = async (orderNo: string) => {
  const list = await api<any[]>("/api/orders", { cookie });
  return list.body.find((o) => o.orderNo === orderNo).id as number;
};
const adminProduct = async (id: number) => (await api<any[]>("/api/products?full=1", { cookie })).body.find((p) => p.id === id);

beforeAll(async () => {
  cookie = await login();
});

describe("auth", () => {
  test("login rejects bad password", async () => {
    const r = await api("/api/login", { method: "POST", body: { user: "admin", password: "nope" } });
    expect(r.status).toBe(401);
    expect(r.body).toEqual({ error: "Wrong name or password" });
  });
  test("/api/me needs a session", async () => {
    expect((await api("/api/me")).status).toBe(401);
    expect((await api("/api/me", { cookie })).body).toEqual({ user: "admin" });
  });
  test("admin list without session is 401", async () => {
    const r = await api("/api/orders");
    expect(r.status).toBe(401);
    expect(r.body).toEqual({ error: "Please log in" });
  });
  test("mutation with foreign Origin is blocked", async () => {
    const r = await api("/api/suppliers", { method: "POST", cookie, origin: "http://evil.example", body: { name: "x" } });
    expect(r.status).toBe(403);
    expect(r.body).toEqual({ error: "Blocked" });
  });
});

describe("settings", () => {
  test("settings round-trip", async () => {
    const s = { deliveryDhaka: 70, deliveryOutside: 130, bkash: "01711111111", nagad: "", cod: true };
    expect((await api("/api/settings", { method: "PUT", cookie, body: s })).body).toEqual({ ok: true });
    expect((await api("/api/settings")).body).toEqual(s);
  });
});

describe("products", () => {
  test("product with variants (public view hides cost)", async () => {
    const r = await api("/api/products", {
      method: "POST", cookie,
      body: { name: variantName, category: "Smoke", price: "500", qty: 0, img: "", desc: "d", cost: 200,
        variants: [{ color: "Red", qty: 3 }, { color: "Blue", price: "650", qty: 0 }] },
    });
    variantProductId = r.body.id;
    expect(variantProductId).toBeGreaterThan(0);

    const pub = (await api<any[]>("/api/products")).body.find((p) => p.id === variantProductId);
    expect(pub.qty).toBe(3);
    expect(pub.price).toBe(500);
    expect(pub.desc).toBe("d");
    expect(pub).not.toHaveProperty("cost");
    expect(pub.variants.map((v: any) => v.label)).toEqual(["Red", "Blue"]);
    const [red, blue] = pub.variants;
    redId = red.id;
    blueId = blue.id;
    expect(red.price).toBe(500);
    expect(blue.price).toBe(650);
    expect(red).not.toHaveProperty("cost");

    const full = await adminProduct(variantProductId);
    expect(full.cost).toBe(200);
    expect(full.variants[1].ownPrice).toBe("650");
  });

  test("plain product", async () => {
    const r = await api("/api/products", { method: "POST", cookie, body: { name: plainName, category: "Smoke", price: "300", qty: 1, cost: 100 } });
    plainProductId = r.body.id;
    const p = await adminProduct(plainProductId);
    expect(p.qty).toBe(1);
    expect(p.variants).toEqual([]);
  });
});

describe("orders", () => {
  test("order needs variant", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, qty: 1 }]) });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: `Please choose an option for "${variantName}"` });
  });
  test("bad phone", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: redId, qty: 1 }], { phone: "12345" }) });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "Enter a valid mobile number like 01XXXXXXXXX" });
  });
  test("out of stock variant", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: blueId, qty: 1 }]) });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: `"${variantName} (Blue)" is out of stock` });
  });
  test("bkash needs a TrxID", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: redId, qty: 1 }], { pay: "bkash", trx: "" }) });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "Enter the Transaction ID (TrxID) from your payment" });
  });
  test("order happy path", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: redId, qty: 2 }]) });
    expect(r.status).toBe(200);
    expect(r.body.orderNo).toMatch(/^PS-\d+$/);
    expect(r.body.delivery).toBe(70);
    expect(r.body.total).toBe(500 * 2 + 70);
    orderA = { id: await findOrderId(r.body.orderNo), total: r.body.total };

    const list = await api<any[]>("/api/orders", { cookie });
    const saved = list.body.find((o) => o.id === orderA.id);
    expect(saved.status).toBe("pending");
    expect(saved.items).toEqual([{ id: variantProductId, variantId: redId, name: variantName, variant: "Red", price: 500, cost: 200, qty: 2 }]);
    expect(saved.created_at).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
  test("order honeypot saves nothing", async () => {
    const before = (await api<any[]>("/api/orders", { cookie })).body.length;
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: redId, qty: 1 }], { website: "x" }) });
    expect(r.body).toEqual({ orderNo: "PS-1000", delivery: 0, total: 0 });
    expect((await api<any[]>("/api/orders", { cookie })).body.length).toBe(before);
  });
  test("status confirm/cancel moves stock", async () => {
    const r = await api("/api/orders", { method: "POST", body: order([{ id: variantProductId, variantId: redId, qty: 2 }]) });
    orderB = { id: await findOrderId(r.body.orderNo), total: r.body.total };

    expect((await api(`/api/orders/${orderA.id}`, { method: "PUT", cookie, body: { status: "confirmed" } })).body).toEqual({ ok: true });
    expect((await adminProduct(variantProductId)).variants[0].qty).toBe(1);

    const blocked = await api(`/api/orders/${orderB.id}`, { method: "PUT", cookie, body: { status: "confirmed" } });
    expect(blocked.status).toBe(409);
    expect(blocked.body).toEqual({ error: `Not enough stock for ${variantName} (Red) (1 left)` });
    expect((await adminProduct(variantProductId)).variants[0].qty).toBe(1);

    await api(`/api/orders/${orderA.id}`, { method: "PUT", cookie, body: { status: "cancelled" } });
    expect((await adminProduct(variantProductId)).variants[0].qty).toBe(3);
  });
  test("unknown status", async () => {
    const r = await api(`/api/orders/${orderB.id}`, { method: "PUT", cookie, body: { status: "lost" } });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "Unknown status" });
  });
});

describe("customers", () => {
  test("groups by phone and skips cancelled in totals", async () => {
    const list = (await api<any[]>("/api/customers", { cookie })).body;
    const c = list.find((x) => x.phone === phone);
    expect(c.orders).toHaveLength(2);
    expect(c.count).toBe(1);
    expect(c.spent).toBe(orderB.total);
    expect(c.name).toBe("Smoke Tester");
  });
});

describe("suppliers and purchases", () => {
  test("supplier CRUD", async () => {
    expect((await api("/api/suppliers", { method: "POST", cookie, body: { name: "" } })).body).toEqual({ error: "Supplier name is required" });
    supplierId = (await api("/api/suppliers", { method: "POST", cookie, body: { name: `Smoke Supplier ${run}`, phone: "017" } })).body.id;
    expect(supplierId).toBeGreaterThan(0);
    expect((await api(`/api/suppliers/${supplierId}`, { method: "PUT", cookie, body: { name: `Smoke Supplier ${run} B`, phone: "018" } })).body).toEqual({ ok: true });
    const s = (await api<any[]>("/api/suppliers", { cookie })).body.find((x) => x.id === supplierId);
    expect(s).toMatchObject({ name: `Smoke Supplier ${run} B`, phone: "018", purchases: 0, total: 0, paid: 0 });
  });
  test("purchase addStock raises qty and sets cost", async () => {
    const r = await api("/api/purchases", {
      method: "POST", cookie,
      body: { supplierId, date: "2026-01-15", paid: 2000, addStock: true, note: "n", items: [{ productId: variantProductId, variantId: redId, qty: 5, cost: 180 }] },
    });
    expect(r.body.ref).toMatch(/^PU-\d+$/);
    expect(r.body.total).toBe(900);
    const v = (await adminProduct(variantProductId)).variants[0];
    expect(v.qty).toBe(8);
    expect(v.cost).toBe(180);
    const p = (await api<any[]>("/api/purchases", { cookie })).body.find((x) => x.id === r.body.id);
    expect(p).toMatchObject({ supplierId, date: "2026-01-15", total: 900, paid: 900, stocked: true, note: "n" });
  });
  test("delete supplier with purchases is refused", async () => {
    const r = await api(`/api/suppliers/${supplierId}`, { method: "DELETE", cookie });
    expect(r.status).toBe(409);
    expect(r.body).toEqual({ error: "This supplier has purchases. Delete those first." });
  });
  test("purchase delete clamps stock at 0", async () => {
    const r = await api("/api/purchases", {
      method: "POST", cookie, body: { supplierId, items: [{ productId: plainProductId, qty: 5, cost: 90 }] },
    });
    expect((await adminProduct(plainProductId)).qty).toBe(6);
    await api(`/api/products/${plainProductId}`, { method: "PUT", cookie, body: { name: plainName, category: "Smoke", price: "300", qty: 2, cost: 90 } });
    expect((await api(`/api/purchases/${r.body.id}`, { method: "DELETE", cookie })).body).toEqual({ ok: true });
    expect((await adminProduct(plainProductId)).qty).toBe(0);
  });
  test("purchase payment edit clamps to total", async () => {
    const list = (await api<any[]>("/api/purchases", { cookie })).body.filter((x) => x.supplierId === supplierId);
    const p = list[0];
    await api(`/api/purchases/${p.id}`, { method: "PUT", cookie, body: { paid: 999999, note: "paid" } });
    const after = (await api<any[]>("/api/purchases", { cookie })).body.find((x) => x.id === p.id);
    expect(after.paid).toBe(p.total);
    expect(after.note).toBe("paid");
  });
});

describe("overview", () => {
  test("report shape", async () => {
    const r = await api("/api/overview?range=all", { cookie });
    expect(Object.keys(r.body).sort()).toEqual(
      ["byMonth", "byProduct", "cogs", "delivery", "margin", "orders", "profit", "purchases", "range", "sales", "status", "stockValue", "units"].sort(),
    );
    expect(Object.keys(r.body.purchases).sort()).toEqual(["bySupplier", "paid", "total"]);
  });
});

describe("upload and images", () => {
  test("empty upload is rejected", async () => {
    const r = await api("/api/upload", { method: "POST", cookie, raw: new Uint8Array(0) });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "No image received" });
  });
  test("too large upload is rejected", async () => {
    const r = await api("/api/upload", { method: "POST", cookie, raw: new Uint8Array(2_000_001) });
    expect(r.status).toBe(413);
  });
  test("upload then serve", async () => {
    const r = await api("/api/upload", { method: "POST", cookie, raw: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]) });
    expect(r.body.url).toMatch(/^\/img\/[\w-]+\.jpg$/);
    const img = await fetch(BASE_URL + r.body.url);
    expect(img.status).toBe(200);
    expect(img.headers.get("content-type")).toBe("image/jpeg");
  });
  test("bad image key is 404", async () => {
    expect((await api("/img/nope.jpg")).status).toBe(404);
  });
});

describe("cleanup", () => {
  test("delete products", async () => {
    expect((await api(`/api/products/${variantProductId}`, { method: "DELETE", cookie })).body).toEqual({ ok: true });
    expect((await api(`/api/products/${plainProductId}`, { method: "DELETE", cookie })).body).toEqual({ ok: true });
    expect(await adminProduct(variantProductId)).toBeUndefined();
  });
});
