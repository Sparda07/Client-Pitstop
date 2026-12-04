// Takes screenshots of every public and admin view so a refactor can be compared pixel by pixel.
// Usage: npm run shots -- <outDir>   (needs `npm run dev` running and `npm run db:seed` applied)
import { chromium, type Page } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.SMOKE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".shots/latest";
mkdirSync(out, { recursive: true });

const sizes = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function settle(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(400);
}

async function shot(page: Page, size: string, name: string, fullPage = false) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(out, `${size}-${name}.png`), fullPage, animations: "disabled" });
  console.log("saved", `${size}-${name}.png`);
}

async function main() {
  const browser = await chromium.launch();
  for (const size of sizes) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, reducedMotion: "reduce" });
    await ctx.addInitScript(() => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem("pitstop-cart", JSON.stringify({ "1-1": 1, "4-0": 2 }));
        sessionStorage.setItem("seeded", "1");
      }
    });
    const page = await ctx.newPage();

    // Public site
    await page.goto(BASE + "/");
    await settle(page);
    await shot(page, size.name, "home", true);
    await page.getByRole("button", { name: "Open cart" }).click();
    await shot(page, size.name, "cart");
    await page.getByRole("button", { name: "Checkout", exact: true }).click();
    await page.waitForTimeout(500);
    await shot(page, size.name, "checkout");

    // Admin
    await page.goto(BASE + "/admin");
    await page.waitForSelector("input[name=user]");
    await shot(page, size.name, "admin-login");
    await page.fill("input[name=user]", "admin");
    await page.fill("input[name=password]", "wrong");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.getByText("Wrong name or password").waitFor();
    await shot(page, size.name, "admin-login-failed");
    await page.fill("input[name=password]", "admin123");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.getByRole("button", { name: "Overview", exact: true }).waitFor();

    await page.getByRole("button", { name: "All time" }).click();
    await page.getByText("Profit by month").waitFor();
    await shot(page, size.name, "admin-overview", true);

    await page.getByRole("button", { name: "Products", exact: true }).click();
    await page.getByText("Full-face helmet").first().waitFor();
    await settle(page);
    await shot(page, size.name, "admin-products", true);
    await page.getByRole("heading", { name: "Full-face helmet" }).click();
    await page.getByText("Edit item").waitFor();
    await shot(page, size.name, "admin-product-drawer");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: /^Orders/ }).click();
    await page.getByText("PS-1002").first().waitFor();
    await shot(page, size.name, "admin-orders", true);

    await page.getByRole("button", { name: "Customers", exact: true }).click();
    await page.getByText("Karim Hasan").first().waitFor();
    await shot(page, size.name, "admin-customers", true);
    await page.getByText("Rahim Uddin").first().click();
    await page.getByText("Print customer sheet").waitFor();
    await shot(page, size.name, "admin-customer-panel");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Suppliers", exact: true }).click();
    await page.getByText("Dhaka Moto Parts").first().waitFor();
    await shot(page, size.name, "admin-suppliers", true);
    await page.getByText("Dhaka Moto Parts").first().click();
    await page.getByText("Save supplier").waitFor();
    await shot(page, size.name, "admin-supplier-panel");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^Purchases/ }).click();
    await page.getByText("PU-1001").first().waitFor();
    await shot(page, size.name, "admin-purchases", true);
    await page.getByRole("button", { name: "+ Purchase" }).click();
    await page.getByText("+ Add another item").waitFor();
    await shot(page, size.name, "admin-purchase-form");
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByText("Save settings").waitFor();
    await shot(page, size.name, "admin-settings", true);

    await ctx.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
