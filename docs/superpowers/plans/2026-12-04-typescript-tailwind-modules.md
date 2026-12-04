# TypeScript + Tailwind + Feature Modules Implementation Plan (Phase 1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert PitStop 1216 from JS + plain CSS to strict TypeScript + Tailwind v4, organised in feature modules. It must look and behave exactly the same.

**Architecture:** `src/app` holds only routes and pages, and these call `src/modules/<domain>`. Database access goes through Drizzle repositories. In this phase Drizzle runs on the existing **D1** (sqlite-core). The later Supabase swap (Phase 2, separate plan) only changes `src/db/schema.ts`, `src/db/client.ts`, and the few dialect-specific queries marked `// DIALECT:`.

**Tech Stack:** Next.js 15, React 19, TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/postcss`), Drizzle ORM (`drizzle-orm/d1`), OpenNext Cloudflare, Vitest, Playwright (screenshots only).

**Spec:** `docs/superpowers/specs/2026-12-04-typescript-tailwind-supabase-design.md`. Phase 1 only. Supabase, the data migration and `DATABASE_URL` are deferred by the owner.

## Global Constraints

- No visible change: colours, fonts, weights, spacing, text, layout, breakpoints and behaviour stay identical. Screenshots must match the baseline.
- `src/config/site.ts` content is byte-identical to today's `SITE`, `SERVICES`, `GALLERY`, `TRUST` and `FALLBACK_PRODUCTS` values.
- API routes, methods, request bodies, response JSON shapes and status codes stay identical. The cart localStorage key stays `pitstop-cart`.
- Business rules stay identical: order validation, `PS-`/`PU-` numbering, stock moves on status change, purchase stock and cost updates, the `website` honeypot, and the 2 MB upload limit.
- Only these non-TS code files may remain: `src/styles/globals.css`, `postcss.config.mjs`, and `next-env.d.ts`. Everything else is `.ts`/`.tsx`. `wrangler.jsonc`, `.sql` and images stay.
- `tsconfig` has `"strict": true`. No `any` except at JSON parse boundaries, typed straight after.
- Theme values come from the current `:root` blocks verbatim: `--y:#FDBE0A --r:#E8262B --o:#ff9d2e --g:#3ecf8e --bg:#000 --p:#141414 --p2:#1e1e1e --line:#2a2a2a --t:#f4f4f4 --m:#9a9a9a`, site body weight 300 / headings 200, hero image `/images/hero.jpg`.
- Any query that is SQLite-only gets a `// DIALECT:` comment.

## Review Focus

1. **A cart saved by the old site** (`{"12-5":2}` in `pitstop-cart`) must load in the new site, with the same lines and capped quantities. The test goes in Task 8 (screenshot run with seeded localStorage).
2. **An order for a product with variants but no `variantId`** must return 400 `Please choose an option for "<name>"`. The test goes in Task 1 (smoke).
3. **A status change into `confirmed` with too little stock** must return 409 with no stock change. The test goes in Task 1 (smoke).
4. **Deleting a stocked purchase whose quantities exceed current stock** must clamp stock at 0, never go negative. The test goes in Task 1 (smoke).
5. **Database unreachable** must make the home page render `FALLBACK_PRODUCTS` and not crash. The test goes in Task 7 (unit test of the page data loader with a throwing repository).

---

### Task 1: Safety net (git baseline, API smoke tests, screenshot baseline)

**Files:**
- Create: `.gitignore` (node_modules, .next, .open-next, .wrangler, .dev.vars, .baseline, test-results)
- Create: `vitest.config.ts`, `tests/smoke/api.smoke.test.ts`, `tests/smoke/client.ts`
- Create: `scripts/screenshots.ts`

**Interfaces:**
- Produces: `npm run test:smoke`, which runs against `BASE_URL` (default `http://localhost:3000`) and logs in as `admin`/`admin123` from `.dev.vars`. Also `npm run shots -- <outDir>`, which writes PNGs.

- [ ] **Step 1:** `git init` and commit the untouched project as `chore: baseline before TS/Tailwind migration`.
- [ ] **Step 2:** Add devDeps `vitest`, `tsx` and `playwright`, then run `npx playwright install chromium`.
- [ ] **Step 3: Write the smoke tests**, run sequentially against the live server. `client.ts` gives `api(path, {method, body, cookie})` and `login(): Promise<string>`, which returns the cookie from `set-cookie`. Tests and assertions:
  - `login rejects bad password` → 401 `{error:"Wrong name or password"}`.
  - `/api/me` without cookie → 401, and with cookie → `{user:"admin"}`.
  - `settings round-trip`: PUT `{deliveryDhaka:70,deliveryOutside:130,bkash:"01711111111",nagad:"",cod:true}`, then GET returns the same values.
  - `product with variants`: POST a product `price:"500"` with variants `[{color:"Red",qty:3},{color:"Blue",price:"650",qty:0}]`. The public GET shows `qty:3`, variant labels `Red`/`Blue`, Blue `price:650`, and no `cost` key. GET `?full=1` includes `cost`.
  - `order needs variant`: POST an order with that product and no variantId → 400 `Please choose an option for "<name>"`.
  - `order happy path` (cod) → 200, `orderNo` matches `/^PS-\d+$/`, `total = 500*2 + 70`.
  - `order honeypot`: `website:"x"` → `{orderNo:"PS-1000",delivery:0,total:0}`, and the order count is unchanged.
  - `bad phone` → 400 `Enter a valid mobile number like 01XXXXXXXXX`.
  - `status confirm with insufficient stock` → 409, and the variant qty is unchanged.
  - `status confirm/cancel` moves stock down and then back up.
  - `customers` groups by phone with `count`/`spent` excluding cancelled orders.
  - `supplier CRUD`, plus `delete supplier with purchases` → 409.
  - `purchase addStock` raises qty and sets cost, and `ref` matches `/^PU-\d+$/`. `purchase delete` clamps qty at 0.
  - `overview?range=all` has keys `sales,cogs,delivery,profit,margin,units,orders,status,stockValue,purchases,byProduct,byMonth`.
  - `upload` rejects an empty body with 400 and a >2 MB body with 413. A small body → `{url:/^\/img\/[\w-]+\.jpg$/}`, and GET of that url → 200 `image/jpeg`.
  - `mutation with foreign Origin` → 403 `{error:"Blocked"}`.
- [ ] **Step 4:** Reset the local D1 (`npx wrangler d1 execute pitstop --local --file=schema.sql` after deleting `.wrangler/state`). Run `npm run dev`, then `npm run test:smoke`. Expected: all PASS against the **old** code. This is the behaviour contract.
- [ ] **Step 5: Write `scripts/screenshots.ts`** with Playwright chromium. Shots at 1280×900 and 390×844:
  - `/` full page;
  - `/` with the cart open, seeded with a product via localStorage `pitstop-cart`;
  - the checkout view;
  - `/admin` login;
  - `/admin` failed login (shake + message);
  - each admin tab (overview, products, product drawer open, orders, customers with panel open, suppliers, settings).

  Seed data comes from the smoke tests. Run with `npm run shots -- .baseline`.
- [ ] **Step 6:** Commit with `test: add API smoke tests and screenshot baseline script`.

### Task 2: TypeScript + Tailwind tooling

**Files:**
- Create: `tsconfig.json` (strict, `paths {"@/*":["./src/*"]}`, `moduleResolution: "bundler"`), `next.config.ts` (same body as `next.config.mjs`), `postcss.config.mjs` (`{ plugins: { "@tailwindcss/postcss": {} } }`), `src/styles/globals.css` (`@import "tailwindcss";` + `@theme` tokens from Global Constraints), `src/types/cloudflare-env.d.ts` (via `npx wrangler types src/types/cloudflare-env.d.ts`)
- Delete: `jsconfig.json`, `next.config.mjs`
- Modify: `package.json`, adding the scripts `typecheck: "tsc --noEmit"`, `test`, `test:smoke`, `shots`

**Interfaces:**
- Produces: Tailwind colour utilities `bg-y text-y bg-r text-r text-o text-g bg-bg bg-p bg-p2 border-line text-t text-m`, and the font variables `--font-inter`, `--font-hind` set by layouts.

- [ ] **Step 1:** Install `typescript @types/react @types/react-dom @types/node tailwindcss @tailwindcss/postcss drizzle-orm` and `drizzle-kit` (dev).
- [ ] **Step 2:** Create the files above. Then run `npm run typecheck`. Expected: it passes, since JS files are not type-checked yet (`allowJs: true` temporarily; Task 9 removes it).
- [ ] **Step 3:** Run `npm run dev` and `npm run test:smoke`. Expected: all PASS.
- [ ] **Step 4:** Commit with `build: add TypeScript and Tailwind v4 tooling`.

### Task 3: Shared core (`config`, `lib`, `db`)

**Files:**
- Create: `src/config/site.ts` (content copied verbatim from `src/lib/site.js`, typed `Site`, `Service`, `GalleryItem`, `TrustItem`)
- Create: `src/lib/cloudflare.ts` (`getEnv(): Promise<CloudflareEnv>`), `src/lib/http.ts` (`json(data, status=200)`, `badRequest(msg)`, `readJson<T>(req): Promise<T|null>`), `src/lib/dates.ts` (`toDhaka`, `rangeBounds`, `todayDhaka`, `formatDay`), `src/lib/format.ts` (`taka`, `tel`, `wa`, `stockOf`, `clean`, `money`, `normPhone`, `imgOk`)
- Create: `src/db/schema.ts` (sqlite-core tables mirroring `schema.sql` exactly, same column names), `src/db/client.ts` (`getDb(): Promise<DrizzleD1Database<typeof schema>>`)
- Test: `tests/unit/format.test.ts`, `tests/unit/dates.test.ts`

**Interfaces:**
- Produces: everything above. `taka(p: number | string): string`. The admin variant returns `"No price"` for `""`, exported as `takaAdmin`.

- [ ] **Step 1: Write the failing unit tests:**
  - `normPhone("+8801711111111") === "01711111111"`, `normPhone("01211111111") === ""`;
  - `taka(6500) === "৳6,500"`, `taka("On request") === "On request"`, `takaAdmin("") === "No price"`;
  - `stockOf({qty:5}).cls === "low"`, `stockOf({qty:0}).text === "Out of stock"`;
  - `tel("+880 1992 855 696") === "tel:+8801992855696"`;
  - `rangeBounds("all")` deep-equals `{}`;
  - `rangeBounds("month").fromDate` ends with `-01`;
  - `toDhaka("2026-01-01 20:00:00").toISOString().startsWith("2026-01-02T02:00")`.
- [ ] **Step 2:** Run `npx vitest run tests/unit`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement the files, porting logic verbatim from `src/lib/*.js` and `src/components/admin/api.js`.
- [ ] **Step 4:** Run `npx vitest run tests/unit`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat(core): typed config, lib helpers and Drizzle schema`.

### Task 4: Server modules: auth, settings, products, upload/img

**Files:**
- Create: `src/modules/auth/{session.ts,guard.ts}`. Ported from `lib/auth.js`; `COOKIE="pitstop_session"` and 12 h stay.
- Create: `src/modules/settings/{types.ts,repository.ts}` (`getSettings`, `saveSettings`, `DEFAULT_SETTINGS`)
- Create: `src/modules/products/{types.ts,validation.ts,repository.ts}` (`listProducts({withCost})`, `createProduct`, `updateProduct`, `deleteProduct`, `syncVariants`, `variantLabel`)
- Create: `src/modules/media/{repository.ts}` (`putPhoto`, `getPhoto`, `dropPhotoIfUnused`)
- Replace each with `route.ts` of identical behaviour: `src/app/api/{login,logout,me,settings,products,products/[id],upload}/route.ts`, `src/app/img/[key]/route.ts`
- Delete: the matching `.js` routes, `src/lib/auth.js`, `src/lib/cf.js`

**Interfaces:**
- Produces: `requireUser(req: NextRequest): Promise<{user:string} | {error:Response}>`, `Product`, `Variant`, `PublicProduct`, `AdminProduct`, `Settings` types. Route handlers stay under 20 lines each: parse, call the module, respond.

- [ ] **Step 1:** Implement the modules. Use Drizzle query builder. Use `db.batch([...])` where the old code used `d.batch`, keeping atomicity.
- [ ] **Step 2:** Replace the routes. Run `npm run typecheck`. Expected: pass.
- [ ] **Step 3:** Run `npm run test:smoke`. Expected: all PASS.
- [ ] **Step 4:** Commit with `refactor(api): auth, settings, products and media modules`.

### Task 5: Server modules: orders, customers, suppliers, purchases, overview

**Files:**
- Create: `src/modules/orders/{types.ts,validation.ts,repository.ts,service.ts}`. `placeOrder(body)` and `changeStatus(id, status)` hold the exact rules from `api/orders/*.js`. `STATUSES` and `TAKES_STOCK` are exported.
- Create: `src/modules/customers/service.ts` (`listCustomers()`)
- Create: `src/modules/suppliers/{types.ts,validation.ts,repository.ts}`. The `ORDER BY lower(name)` replaces `COLLATE NOCASE`; mark it `// DIALECT:` if raw.
- Create: `src/modules/purchases/{types.ts,repository.ts,service.ts}`. `max(0, qty - ?)` is marked `// DIALECT:` (becomes `GREATEST` in Phase 2).
- Create: `src/modules/overview/service.ts` (`buildOverview(range)`)
- Replace: `src/app/api/{orders,orders/[id],customers,suppliers,suppliers/[id],purchases,purchases/[id],overview}/route.ts`
- Delete: the matching `.js` routes, `src/lib/db.js`, `src/lib/validate.js`, `src/lib/dates.js`
- Test: `tests/unit/orders.test.ts`

**Interfaces:**
- Consumes: Task 3 `getDb`, `clean`, `normPhone`, `rangeBounds`, `toDhaka`; Task 4 `getSettings`, `variantLabel`, `requireUser`.
- Produces: `Order`, `OrderItem`, `OrderStatus`, `Supplier`, `Purchase`, `Customer`, `Overview` types. These are used by the admin UI in Task 8.

- [ ] **Step 1: Write the failing unit test** `parseOrderInput` in `orders/validation.ts`. Assertions:
  - merges duplicate `id-variantId` lines (`[{id:1,qty:1},{id:1,qty:2}]` → one line, q 3);
  - drops `qty >= 100`;
  - drops `id <= 0`;
  - `area` other than `"outside"` → `"dhaka"`;
  - `trx` is upper-cased.
- [ ] **Step 2:** Run `npx vitest run tests/unit/orders.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement the modules and routes.
- [ ] **Step 4:** Run `npx vitest run` and `npm run test:smoke`. Expected: all PASS.
- [ ] **Step 5:** Commit with `refactor(api): orders, customers, suppliers, purchases and overview modules`.

### Task 6: Global styles and layouts

**Files:**
- Modify: `src/styles/globals.css`. It holds `@theme` tokens, `@layer base` for element defaults that cannot live on a component (`*{box-sizing;margin:0}`, `html` smooth scroll + `scroll-padding-top:80px`, `:focus-visible`, form element `font:inherit`), the `@keyframes` `shake in sh fade slidein bump`, the reduced-motion rules, and `@custom-variant` for the `.alt` section context if needed.
- Create: `src/app/(site)/layout.tsx` (Inter 100..900 + Hind Siliguri 400/500 via `next/font/google`; body classes reproduce `font:300 1rem/1.7` on `bg-bg text-t`; metadata unchanged)
- Create: `src/app/(admin)/layout.tsx` (Inter 300..700; body reproduces `font:400 .95rem/1.5`, `min-h-screen`; metadata unchanged)
- Delete: `src/app/(site)/layout.js`, `src/app/(site)/globals.css`, `src/app/(admin)/layout.js`, `src/app/(admin)/admin.css`. Only delete these when Tasks 7 and 8 land; until then both CSS files are still imported.

**Interfaces:**
- Produces: the layout files used by Tasks 7 and 8.

- [ ] **Step 1:** Write the files. Keep importing the old CSS files from the new layouts, so the site still looks right.
- [ ] **Step 2:** Run `npm run typecheck`, then `npm run shots -- .shots/t6`. Compare with `.baseline`. Expected: identical.
- [ ] **Step 3:** Commit with `refactor(ui): typed layouts with next/font and Tailwind entry`.

### Task 7: Public site UI → TSX + Tailwind

**Files:**
- Create: `src/components/site/{TopBar.tsx,SiteHeader.tsx,Footer.tsx,SectionHeading.tsx,Icon.tsx,Pic.tsx}`
- Create: `src/modules/home/{loadHomeData.ts,sections/*.tsx}`. The sections are Hero, Services, Why, About, Gallery, Book and Contact.
- Create: `src/modules/shop/components/{Shop.tsx,ProductCard.tsx}`
- Create: `src/modules/cart/{CartContext.tsx,CartDrawer.tsx,CartList.tsx,Checkout.tsx,OrderDone.tsx,useCartStorage.ts}` (key `pitstop-cart`)
- Create: `src/modules/contact/components/{BookForm.tsx,ContactForm.tsx,HeroBar.tsx}` (formsubmit / WhatsApp logic unchanged)
- Replace: `src/app/(site)/page.tsx` (composes sections; `dynamic = "force-dynamic"`)
- Delete: `src/app/(site)/page.js`, `src/components/{SiteHeader,HeroBar,BookForm,ContactForm,Shop,Cart}.js`, `src/lib/site.js`, `src/app/(site)/globals.css`
- Test: `tests/unit/loadHomeData.test.ts`

**Interfaces:**
- Consumes: Task 3 `SITE` etc., `taka`, `tel`, `wa`, `stockOf`; Task 4 `listProducts`.
- Produces: `loadHomeData(list = listProducts): Promise<{products, bookable}>`, which falls back to `FALLBACK_PRODUCTS` when `list` throws.

- [ ] **Step 1: Write the failing test.** `loadHomeData(() => Promise.reject(new Error()))` resolves with `products === FALLBACK_PRODUCTS`, and `bookable` equals `["Bike service & repair","Modification & upgrade","Wash & detailing"]`.
- [ ] **Step 2:** Run it. Expected: FAIL. Then implement and run again. Expected: PASS.
- [ ] **Step 3: Port each component to TSX.** Translate every rule in `globals.css` that applies to it into Tailwind classes, using arbitrary values where the scale differs, e.g. `px-[5vw]`, `max-[900px]:`, `text-[clamp(2.8rem,7vw,5rem)]`. The hero gradient and image use an arbitrary `bg-[...]` from the `--hero-img` token. `h2::after` uses `after:` utilities inside `SectionHeading`. The `.alt` card backgrounds are passed as a prop.
- [ ] **Step 4:** Remove the old `globals.css` import from the site layout. Run `npm run shots -- .shots/t7` and compare every public shot with `.baseline` at both widths. Expected: no visible difference. Fix until identical.
- [ ] **Step 5:** Commit with `refactor(site): public site in TSX + Tailwind`.

### Task 8: Admin UI → TSX + Tailwind

**Files:**
- Create: `src/modules/admin/{AdminApp.tsx,LoginForm.tsx,AdminHeader.tsx,Tabs.tsx,Toasts.tsx,api-client.ts,print.ts}`. `print.ts` keeps its own inline CSS string, which is allowed because it is a TS string.
- Create: `src/components/ui/{Panel.tsx,Button.tsx}`
- Create: tab components in their modules: `products/components/{ProductsTab,ProductDrawer,VariantRows}.tsx`, `orders/components/OrdersTab.tsx`, `customers/components/CustomersTab.tsx`, `suppliers/components/{SuppliersTab,PurchaseForm}.tsx`, `settings/components/SettingsTab.tsx`, `overview/components/OverviewTab.tsx`
- Replace: `src/app/(admin)/admin/page.tsx`
- Delete: `src/components/admin/*.js`, `src/app/(admin)/admin/page.js`, `src/app/(admin)/admin.css`

**Interfaces:**
- Consumes: the Task 5 types for every API payload; `takaAdmin`, `LOW_STOCK_AT = 5`.

- [ ] **Step 1:** Port each component. Translate the `admin.css` rules to Tailwind, with breakpoints `max-[700px]:` and `max-[640px]:`. `.stat`'s per-card `--c` colour becomes a style prop.
- [ ] **Step 2:** Run `npm run typecheck` and `npm run test:smoke`. Expected: PASS.
- [ ] **Step 3: Run the old-cart check.** Seed localStorage `pitstop-cart` with `{"<pid>-<vid>":99}`, open the cart, and confirm the qty is capped at stock. Then run `npm run shots -- .shots/t8` and compare all admin shots with `.baseline`. Expected: identical.
- [ ] **Step 4:** Commit with `refactor(admin): admin panel in TSX + Tailwind`.

### Task 9: Cleanup and final verification

**Files:**
- Modify: `tsconfig.json`, removing `allowJs`.
- Modify: `README.md`, adding the "where to change things" table updated to the new paths (`src/config/site.ts`, `src/styles/globals.css` `@theme`) and a short folder map.
- Delete: any leftover `.js`/`.css` under `src`, plus empty `src/components/admin`.

- [ ] **Step 1:** Run `find src -name "*.js" -o -name "*.jsx" -o -name "*.css" -o -name "*.html"`. Expected: only `src/styles/globals.css`.
- [ ] **Step 2:** Run `npm run typecheck`, `npx vitest run`, `npm run build`, `npm run test:smoke` and `npm run shots -- .shots/final`. Expected: all pass, and the shots match `.baseline`.
- [ ] **Step 3:** Commit with `chore: remove legacy JS/CSS and document new structure`.
