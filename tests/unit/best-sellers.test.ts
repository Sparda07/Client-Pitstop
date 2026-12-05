import { expect, test } from "vitest";
import { pickHomeProducts, rankBestSellers } from "@/modules/shop/best-sellers";
import type { PublicProduct } from "@/modules/products/types";

const item = (id: number, qty: number) => ({ id, variantId: 0, name: "x", variant: "", price: 100, qty });

test("ranks products by units sold, counting only confirmed/shipped/delivered orders", () => {
  const orders = [
    { status: "delivered", items: [item(1, 2), item(2, 1)] },
    { status: "confirmed", items: [item(2, 5)] },
    { status: "pending", items: [item(3, 50)] },
    { status: "cancelled", items: [item(1, 50)] },
  ];
  expect(rankBestSellers(orders)).toEqual([2, 1]);
});

const p = (id: number, extra: Partial<PublicProduct> = {}): PublicProduct => ({ id, name: "P" + id, category: "C", price: 100, qty: 5, img: "", ...extra });

test("home picks: featured products, then best sellers topped up with the newest in-stock products", () => {
  const products = [p(9), p(8, { featured: true }), p(7, { qty: 0 }), p(6), p(5), p(4, { featured: true }), p(3, { price: "On request" })];
  const picks = pickHomeProducts(products, [5, 7, 99], 4);
  expect(picks.featured.map((x) => x.id)).toEqual([8, 4]);
  // 5 sold most; 7 is out of stock and 99 no longer exists; then newest priced, in-stock ones
  expect(picks.bestSellers.map((x) => x.id)).toEqual([5, 9, 8, 6]);
});
