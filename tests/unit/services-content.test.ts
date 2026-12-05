import { expect, test } from "vitest";
import { includedItems, lowestPrice, servicesFaq, servicesStats } from "@/modules/services/content";

test("a service note becomes a list of included jobs", () => {
  expect(includedItems("Oil change, brakes, chain, engine work and full checkups")).toEqual(["Oil change", "Brakes", "Chain", "Engine work", "Full checkups"]);
  expect(includedItems("Foam wash, polish and protective coating")).toEqual(["Foam wash", "Polish", "Protective coating"]);
});

test("lowest numeric starting price", () => {
  expect(lowestPrice([{ price: 500 }, { price: "On request" }, { price: 50 }])).toBe(50);
  expect(lowestPrice([{ price: "On request" }])).toBeNull();
});

test("stats only use real site facts", () => {
  const s = servicesStats();
  expect(s.map((x) => x.label)).toEqual(["Services under one roof", "Starting price", "Most jobs", "Open"]);
  expect(s[0].value).toBe("4");
  expect(s[1].value).toBe("৳50");
  expect(s[3].value).toBe("Thu–Mon");
  expect(s[3].sub).toBe("11:00AM – 10:00PM");
});

test("FAQ answers come from the site config", () => {
  const faq = servicesFaq();
  expect(faq.find((f) => f.q.includes("cost"))?.a).toContain("from ৳500");
  expect(faq.find((f) => f.q.includes("open"))?.a).toContain("Thu–Mon 11:00AM – 10:00PM");
});
