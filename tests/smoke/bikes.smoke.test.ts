// Used-bike API. Creates one listing and deletes it again at the end.
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { api, login } from "./client";

let cookie = "";
let id = 0;
const title = `Smoke Bike ${Date.now().toString(36)}`;
const bike = {
  title, brand: "Yamaha", year: 2021, price: 325000, odo: 18500, status: "available", featured: true,
  specs: [{ label: "Engine", value: "155 cc" }], images: ["/img/smoke.jpg"], description: "One owner", contactName: "", contactPhone: "",
};
const publicList = async () => (await api<any[]>("/api/bikes")).body;

beforeAll(async () => {
  cookie = await login();
});
afterAll(async () => {
  if (id) await api(`/api/bikes/${id}`, { method: "DELETE", cookie });
});

describe("used bikes", () => {
  test("only the team can add a bike", async () => {
    expect((await api("/api/bikes", { method: "POST", body: bike })).status).toBe(401);
  });
  test("a name is required", async () => {
    const r = await api("/api/bikes", { method: "POST", cookie, body: { ...bike, title: "" } });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "Bike name is required" });
  });
  test("add a bike and see it on the website", async () => {
    id = (await api("/api/bikes", { method: "POST", cookie, body: bike })).body.id;
    expect(id).toBeGreaterThan(0);
    const b = (await publicList()).find((x) => x.id === id);
    expect(b).toMatchObject({ title, brand: "Yamaha", year: 2021, price: 325000, odo: 18500, status: "available", featured: true, specs: [{ label: "Engine", value: "155 cc" }], images: ["/img/smoke.jpg"] });
    expect(b.created_at).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });
  test("a hidden bike disappears from the website but stays in the admin", async () => {
    expect((await api(`/api/bikes/${id}`, { method: "PUT", cookie, body: { ...bike, status: "hidden" } })).body).toEqual({ ok: true });
    expect((await publicList()).some((x) => x.id === id)).toBe(false);
    expect((await api<any[]>("/api/bikes?all=1", { cookie })).body.some((x) => x.id === id)).toBe(true);
    expect((await api("/api/bikes?all=1")).status).toBe(401);
  });
  test("updating a missing bike is a 404", async () => {
    expect((await api("/api/bikes/99999999", { method: "PUT", cookie, body: bike })).status).toBe(404);
  });
  test("delete", async () => {
    expect((await api(`/api/bikes/${id}`, { method: "DELETE", cookie })).body).toEqual({ ok: true });
    expect((await api<any[]>("/api/bikes?all=1", { cookie })).body.some((x) => x.id === id)).toBe(false);
    id = 0;
  });
});
