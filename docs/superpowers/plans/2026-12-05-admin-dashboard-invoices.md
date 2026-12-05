# Admin dashboard, PDF invoices and saved bookings – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/admin` as a sidebar app with a live Dashboard home, save service bookings, and give every website order an automatic PDF invoice (download + email attachment).

**Architecture:** Server: new `bookings`, `invoices` and `dashboard` modules beside the existing ones (pure `compute`/`data` files + thin DB services + API routes). Client: `AdminApp` becomes a shell (sidebar, top bar, search, "+ New") that switches sections by URL using `history.pushState` (so loaded data survives navigation) and passes "intents" (e.g. open the Add product drawer) to the existing section components.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.9, Tailwind v4 (no preflight), motion v15, Drizzle + postgres.js (Supabase pooler), pdf-lib + @pdf-lib/fontkit, Resend, Vitest, Playwright (browser checks).

**Spec:** `docs/superpowers/specs/2026-12-05-admin-dashboard-invoices-design.md`

## Global Constraints

- No `Promise.all` / parallel queries in server DB code (`src/modules/**` outside `components/`, `src/db/**`); `tests/unit/no-parallel-queries.test.ts` must keep passing.
- Every admin API route starts with `const auth = await requireUser(req); if (auth.error) return auth.error;`.
- Must work on Vercel and Cloudflare Workers: pure-JS deps only, no `fs` in runtime code.
- All UI text and the invoice are English. Amounts shown with `৳` (use `taka()`/`takaAdmin()` from `src/lib/format.ts` in the UI).
- Colours only from theme tokens (brand #fdbe0a, danger, warn, success, page, panel, raised, line, ink, muted, soft); Tailwind has no preflight — admin element defaults are in `src/styles/globals.css` `.admin`.
- All motion via `motion/react`, inside the existing `<MotionConfig reducedMotion="user">`; durations 150–400 ms; never block input.
- Emails/PDFs are best-effort inside `sendLater` (after the response); failures only log.
- Sales rules are today's Overview rules: only `confirmed|shipped|delivered` (`TAKES_STOCK`) count; delivery excluded; item cost = saved `cost` ?? current variant/product cost.
- Dates: stored UTC; reporting by Dhaka date (UTC+6) — helpers in `src/lib/dates.ts`, date-only maths in `src/lib/calendar.ts`.
- Don't run `npm run test:smoke` against Supabase. Run unit tests from PowerShell at `E:\Pitstop_next-main\Pitstop_next-main` (`npx vitest run tests/unit`).
- Commit after each task (no push unless the owner asks). End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Big orders** (20–40 lines, long product names) — the invoice continues onto a second page; no item is cut off or overlaps the totals.
2. **Characters the font lacks** (emoji, unusual symbols in a name/address/note) — the PDF still renders (character replaced), never throws.
3. **Empty shop** (no orders, no bookings, no suppliers — today's real Supabase state) — dashboard shows zeros and plain empty-state sentences, no `NaN`, no `Infinity%`, no crash.
4. **Custom range with "from" after "to"** or a malformed date — API answers 400 with a clear message; the picker prevents it in the UI.
5. **Old orders without an email** — invoice download works; no email/attachment attempted.

---

### Task 1: Saved bookings (backend)

**Files:**
- Modify: `src/db/schema.ts` (add `bookings` table + `BookingRow`)
- Create: `drizzle/0003_*.sql` via `npm run db:generate`
- Create: `src/modules/bookings/types.ts`, `src/modules/bookings/status.ts`, `src/modules/bookings/repository.ts`, `src/modules/bookings/service.ts`
- Modify: `src/modules/email/templates.ts` (add `bookingConfirmedEmail`)
- Modify: `src/app/api/bookings/route.ts` (POST saves; GET admin list)
- Create: `src/app/api/bookings/[id]/route.ts` (PUT status)
- Test: `tests/unit/bookings.test.ts`, extend `tests/unit/email-templates.test.ts`

**Interfaces:**
- Produces:
  - Table `bookings`: `id`, `name`, `phone`, `email`, `bike`, `service`, `date` (text, "" = any day), `details`, `status` (text, default `'new'`), `created_at` (same `createdAt()` helper). `.enableRLS()`.
  - `type BookingStatus = "new" | "confirmed" | "done" | "cancelled"`; `BOOKING_STATUSES: BookingStatus[]`; `BOOKING_STATUS_LABEL: Record<BookingStatus,string>` = New, Confirmed, Done, Cancelled; `isBookingStatus(s: unknown): s is BookingStatus`.
  - `interface Booking extends BookingRequest { id: number; status: BookingStatus; created_at: string }` (`BookingRequest` from `@/modules/email/templates`).
  - `saveBooking(r: BookingRequest): Promise<Booking>`; `listBookings(limit = 300): Promise<Booking[]>` (newest first); `setBookingStatus(id: number, status: unknown): Promise<Booking>` (400 `"Unknown status"`, 404 `"Booking not found"`; sends `bookingConfirmedEmail` via `sendLater` only when the status changes to `confirmed`).
  - `bookingConfirmedEmail(b: Booking): Email` — subject `Your booking is confirmed – ${b.service}`; text says the date (`formatLong(b.date)` or "We will call you to fix the day") .

- [ ] **Step 1: Write failing tests** — `tests/unit/bookings.test.ts`:
  `isBookingStatus("done") === true`, `isBookingStatus("maybe") === false`, `BOOKING_STATUS_LABEL.new === "New"`; in `email-templates.test.ts`: `bookingConfirmedEmail({...booking, date: "2099-01-08"}).subject === "Your booking is confirmed – Wash & detailing"` and its `.text` contains `"Thu, 8 Jan 2099"`; with `date: ""` the text contains `"We will call you to fix the day"`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/bookings.test.ts tests/unit/email-templates.test.ts` — Expected: FAIL (modules/exports missing).
- [ ] **Step 3: Implement** the table, status/types, template, repository (`toBooking(r: BookingRow): Booking`) and service as above. POST `/api/bookings`: `parseBooking` → `saveBooking` → `sendLater(shop, customer)` → `{ ok: true }` (honeypot unchanged). GET (admin) → `listBookings()`. PUT `/api/bookings/[id]` (admin) body `{ status }` → `setBookingStatus` → the updated booking.
- [ ] **Step 4: Generate + apply migration** — `npm run db:generate` (one new file adding only `bookings`), then `npm run db:migrate` (applies to the `DATABASE_URL` in `.env` = Supabase). Expected: migrate prints success; `drizzle/meta/_journal.json` has entry 0003.
- [ ] **Step 5: Run** unit tests + `npx tsc --noEmit` — Expected: all PASS, no type errors.
- [ ] **Step 6: Commit** `feat(bookings): save service bookings and manage their status`.

### Task 2: Invoice data and PDF

**Files:**
- Add deps: `pdf-lib`, `@pdf-lib/fontkit`
- Add: `public/fonts/HindSiliguri-Regular.ttf`, `public/fonts/HindSiliguri-SemiBold.ttf` (OFL, from github.com/google/fonts `ofl/hindsiliguri`; covers Latin and "৳") + `public/fonts/OFL.txt`
- Create: `src/modules/invoices/data.ts`, `src/modules/invoices/pdf.ts`, `src/modules/invoices/assets.ts`
- Create: `src/app/api/orders/[id]/invoice/route.ts`
- Test: `tests/unit/invoices.test.ts`

**Interfaces:**
- Consumes: `Order` (`src/modules/orders/types.ts`), `SITE`, `PAY_LABEL`, `formatDay`.
- Produces:
  - `type InvoiceStamp = "PAID" | "UNPAID" | "CANCELLED"`
  - `interface InvoiceData { number: string; date: string; stamp: InvoiceStamp; billTo: string[]; payment: string[]; rows: { n: number; item: string; qty: number; price: number; amount: number }[]; subtotal: number; delivery: number; total: number }`
  - `invoiceData(o: Order): InvoiceData` — stamp: `cancelled` → CANCELLED; `delivered` → PAID; `pay !== "cod"` and status `confirmed|shipped` → PAID; else UNPAID. `billTo` = name, phone, email (if any), `address, district`, `Inside Dhaka`/`Outside Dhaka`; `payment` = `PAY_LABEL[pay]` and `TrxID …` when not COD; item text = `name (variant)`.
  - `interface InvoiceAssets { regular: Uint8Array; bold: Uint8Array; logo: Uint8Array | null }`
  - `renderInvoicePdf(d: InvoiceData, a: InvoiceAssets): Promise<Uint8Array>` — A4, title metadata `Invoice ${d.number}`.
  - `loadInvoiceAssets(origin: string): Promise<InvoiceAssets>` — fetches `/fonts/HindSiliguri-Regular.ttf`, `/fonts/HindSiliguri-SemiBold.ttf`, `/logo.png` from `origin`; caches the promise in module scope; a missing logo → `null`.
  - `invoicePdfFor(o: Order, origin: string): Promise<Uint8Array>` (in `pdf.ts`, convenience).
  - Route `GET /api/orders/[id]/invoice` (admin) → `new Response(bytes, { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="Invoice-PS-1001.pdf"', "Cache-Control": "no-store" } })`; 404 `{ error: "Order not found" }`.

Layout (A4 595×842 pt, 40 pt margins): header — logo (max 120×40) left, shop name/tagline/address/phones/email under it; right: "INVOICE" (bold 26), `No. PS-1001`, date; a 4 pt brand-yellow (#fdbe0a) bar across under the header; stamp as a rounded outline box (PAID = #1f9d55, UNPAID = #d97706, CANCELLED = #e8262b); two columns "Bill to" / "Payment"; items table with light grey header row (#f1f1f1), right-aligned numbers, wraps long item names; totals block right (Subtotal, Delivery, bold Total with a black rule above); footer line "Thank you for shopping with PitStop 1216" + hours. Rows that don't fit continue on a new page with the table header repeated; totals go after the last row. Characters the font has no glyph for are replaced with "?" before drawing (check with the embedded font's `hasGlyph`/`characterSet` — never throw).

- [ ] **Step 1: Write failing tests** (`tests/unit/invoices.test.ts`, fonts read with `fs.readFileSync("public/fonts/…")` in the test only):
  - `invoiceData({...order, status: "pending", pay: "cod"}).stamp === "UNPAID"`; `delivered` → `"PAID"`; `{pay:"bkash", status:"confirmed"}` → `"PAID"`; `{pay:"bkash", status:"pending"}` → `"UNPAID"`; `cancelled` → `"CANCELLED"`.
  - `invoiceData(order).rows[0]` equals `{ n: 1, item: "Full-face helmet (L)", qty: 1, price: 6500, amount: 6500 }`; `subtotal 6500`, `total 6560`.
  - `renderInvoicePdf` output: first 5 bytes decode to `"%PDF-"`; `(await PDFDocument.load(bytes)).getTitle() === "Invoice PS-1001"`; page count 1.
  - 40 items with 80-character names → page count ≥ 2 (Review Focus 1).
  - name `"Rahim 🏍️ Uddin"` and note with `"✓"` → resolves without throwing (Review Focus 2).
  - order with `email: ""` → `billTo` has no empty line (Review Focus 5).
- [ ] **Step 2: Run** `npx vitest run tests/unit/invoices.test.ts` — Expected: FAIL.
- [ ] **Step 3: Install deps and add fonts** — `npm i pdf-lib @pdf-lib/fontkit`; download the two TTFs + OFL.txt into `public/fonts/`.
- [ ] **Step 4: Implement** `data.ts`, `pdf.ts` (`doc.registerFontkit(fontkit)`, `embedFont(bytes, { subset: true })`, `embedPng`), `assets.ts`, and the route (origin = `new URL(req.url).origin`).
- [ ] **Step 5: Run** tests + `npx tsc --noEmit` — Expected: PASS.
- [ ] **Step 6: Look at it** — with the dev server running, download one invoice via the route (logged-in cookie) for an existing order or a test PGlite order, render page 1 to PNG (e.g. Playwright opening the PDF, or PyMuPDF if available) and check the layout against the description above.
- [ ] **Step 7: Commit** `feat(invoices): PDF invoice for every order`.

### Task 3: Invoices attached to emails

**Files:**
- Modify: `src/modules/email/templates.ts` (`Email` gets `attach?`), `src/modules/email/send.ts`
- Modify: `src/modules/orders/service.ts` (`placeOrder(b, origin)`, `changeOrderStatus(id, status, origin)`), `src/app/api/orders/route.ts`, `src/app/api/orders/[id]/route.ts`
- Test: `tests/unit/email-send.test.ts`

**Interfaces:**
- Consumes: `invoicePdfFor(o, origin)` (Task 2).
- Produces:
  - `interface Attachment { filename: string; content: string /* base64 */ }`
  - `Email.attach?: () => Promise<Attachment[]>` — resolved inside `sendEmail`; if it throws, log `[email] attachment failed` and send without it.
  - `sendEmail` posts `attachments` to Resend when present.
  - `toBase64(bytes: Uint8Array): string` in `send.ts` (no `Buffer` — works on Workers).
  - In `placeOrder`, the customer email gets `attach: async () => [{ filename: \`Invoice-${o.orderNo}.pdf\`, content: toBase64(await invoicePdfFor(o, origin)) }]`; in `changeOrderStatus`, only when the new status is `delivered`.

- [ ] **Step 1: Write failing test** — mock `fetch` + `getSecret` (vi.mock `@/lib/cloudflare`) so a key exists; `sendEmail({ ...mail, attach: async () => [{ filename: "a.pdf", content: "QQ==" }] })` → the posted JSON has `attachments[0].filename === "a.pdf"`; with `attach` throwing → still posts, without `attachments`, and resolves `"sent"`. `toBase64(new Uint8Array([72,105])) === "SGk="`.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement**; routes pass `new URL(req.url).origin`.
- [ ] **Step 4: Run** unit tests + tsc — Expected: PASS (update `orders.test.ts` calls if signatures changed).
- [ ] **Step 5: Commit** `feat(invoices): attach the invoice to order emails`.

### Task 4: Dashboard data and API

**Files:**
- Modify: `src/modules/overview/compute.ts` (extract shared cost helpers, behaviour unchanged)
- Modify: `src/lib/dates.ts` (add `dhakaDayStartUtc`)
- Create: `src/modules/dashboard/types.ts`, `src/modules/dashboard/compute.ts`, `src/modules/dashboard/service.ts`
- Create: `src/app/api/dashboard/route.ts`
- Test: `tests/unit/dashboard.test.ts` (and `overview.test.ts` must still pass)

**Interfaces:**
- Produces:
  - `costLookup(products, variants): (item: OrderItem) => number` and `orderLines(o, cost): { sales: number; cost: number; units: number }` exported from `overview/compute.ts`; `computeOverview` uses them.
  - `dhakaDayStartUtc(iso: string): string` → `"YYYY-MM-DD HH:MM:SS"` UTC of Dhaka midnight (e.g. `"2026-12-05"` → `"2026-12-04 18:00:00"`).
  - Types:
    ```ts
    interface Kpi { value: number; prev: number | null; series: number[] }
    interface OrderLite { id: number; orderNo: string; name: string; total: number; status: OrderStatus; pay: PayMethod; trx: string; created_at: string }
    interface StockAlert { productId: number; name: string; qty: number }   // name includes "(option)"
    interface Dashboard {
      from: string; to: string; bucket: "day" | "week";
      kpis: { sales: Kpi; orders: Kpi; profit: Kpi; avgOrder: Kpi };
      chart: { label: string; sales: number; profit: number; orders: number }[];
      status: Record<OrderStatus, number>;
      topProducts: { name: string; units: number; sales: number; profit: number }[];
      pending: OrderLite[]; recentOrders: OrderLite[]; lowStock: StockAlert[];
      newBookings: number; upcomingBookings: Booking[];
      money: { stockValue: number; owedToSuppliers: number; bikesListed: number; bikesSold: number };
    }
    ```
  - `computeDashboard(input: DashboardInput): Dashboard` (pure; `DashboardInput` = `{ from, to, today, orders (prev-period start … to), products, variants, purchasesTotals: { total, paid }, bookings, bikes: { status }[] }`).
  - `buildDashboard(from: string, to: string): Promise<Dashboard>` — sequential queries; orders where `createdAt >= dhakaDayStartUtc(prevFrom)` and `< dhakaDayStartUtc(addDays(to, 1))`.
  - `GET /api/dashboard?from&to` (admin): both `isIsoDate`, `from <= to`, span ≤ 3660 days, else 400 `"Choose a valid date range"`.
- Rules: previous period = same number of days ending the day before `from`; `prev = null` when the previous period has no sales orders; `avgOrder = orders ? round(sales/orders) : 0`; `series` = per-bucket values; `bucket = "day"` when span ≤ 92 days else `"week"` (weeks counted from `from`); `chart` labels `"5 Dec"` (day) / `"w/c 1 Dec"` (week); `status` counts every order in range by status (all 5 keys present); `topProducts` top 5 by sales; `pending` = status pending, oldest first, max 8 (UI shows TrxID when `pay !== "cod"`); `recentOrders` = newest 6 regardless of range; `lowStock` = products without options and variants with qty ≤ `LOW_STOCK_AT` (5), lowest first, max 8; `newBookings` = status new; `upcomingBookings` = status new|confirmed with date between `today` and `today+6`, or date "", sorted by date ("" last), max 8; `owedToSuppliers = total − paid` over all purchases.

- [ ] **Step 1: Write failing tests** — fixtures: 3 orders in range (2 delivered: sales 1000 + 500, cost 600 + 200; 1 pending), 1 delivered order in the previous period (sales 750). Expect: `kpis.sales.value 1500`, `kpis.sales.prev 750`, `kpis.orders.value 2`, `kpis.profit.value 700`, `kpis.avgOrder.value 750`, `status.pending 1`, `pending[0].orderNo` = the pending one; range 2026-12-01..2026-12-07 → `bucket "day"`, `chart.length 7`, `chart[0].label "1 Dec"`; range of 120 days → `bucket "week"`; empty input → every KPI value 0, `prev null`, no `NaN` anywhere (`JSON.stringify` has no `null` except `prev`s; Review Focus 3); `dhakaDayStartUtc("2026-12-05") === "2026-12-04 18:00:00"`; existing `overview.test.ts` unchanged and passing.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** helpers, compute, service, route.
- [ ] **Step 4: Run** unit tests (incl. no-parallel-queries) + tsc — Expected: PASS. Then `curl` the route without a cookie → 401; with `from=2026-12-07&to=2026-12-01` (logged in, browser devtools or Playwright) → 400 (Review Focus 4).
- [ ] **Step 5: Commit** `feat(dashboard): dashboard data endpoint`.

### Task 5: Admin shell (sidebar, URLs, search, "+ New")

**Files:**
- Replace: `src/app/(admin)/admin/page.tsx` → `src/app/(admin)/admin/[[...section]]/page.tsx`
- Rewrite: `src/modules/admin/AdminApp.tsx`
- Create: `src/modules/admin/sections.ts`, `src/modules/admin/intents.ts`, `src/modules/admin/components/Sidebar.tsx`, `TopBar.tsx`, `SearchBox.tsx`, `NewMenu.tsx`
- Delete: `src/modules/admin/components/Tabs.tsx`, `AdminHeader.tsx` (move logout/user into Sidebar)
- Modify: `src/components/admin/icons.tsx` (icons: dashboard, bookings, reports, search, plus, menu, collapse, external)
- Modify: `ProductsTab`, `BikesTab`, `SuppliersTab`, `CustomersTab`, `OrdersTab` (accept `intent?: Intent` + `onIntentDone?: () => void`)
- Test: `tests/unit/admin-sections.test.ts` (replaces `nav-links.test.ts` assertions that refer to admin tabs, if any)

**Interfaces:**
- Produces:
  - `SECTIONS = [{ key: "dashboard", label: "Dashboard", path: "/admin" }, { key: "orders", label: "Orders", path: "/admin/orders" }, { key: "bookings", label: "Bookings", path: "/admin/bookings" }, { key: "products", label: "Products", path: "/admin/products" }, { key: "bikes", label: "Used bikes", path: "/admin/bikes" }, { key: "customers", label: "Customers", path: "/admin/customers" }, { key: "suppliers", label: "Suppliers", path: "/admin/suppliers" }, { key: "reports", label: "Reports", path: "/admin/reports" }, { key: "settings", label: "Settings", path: "/admin/settings" }] as const`; `type SectionKey`; `sectionFromPath(pathname: string): SectionKey` (unknown → `"dashboard"`).
  - `type Intent = { type: "newProduct" } | { type: "editProduct"; id: number } | { type: "newBike" } | { type: "editBike"; id: number } | { type: "newPurchase"; productId?: number } | { type: "newSupplier" } | { type: "findOrder"; term: string } | { type: "openCustomer"; phone: string }`.
  - `AdminApp` navigation: `go(key: SectionKey, intent?: Intent)` → `window.history.pushState(null, "", path)` (Next keeps `usePathname()` in sync); section = `sectionFromPath(usePathname())`.
  - Search: `searchAll(q: string, data: { orders: Order[]; products: AdminProduct[]; bikes: UsedBike[] }): SearchHit[]` in `SearchBox.tsx`'s sibling `search.ts` — `SearchHit = { kind: "order" | "product" | "customer" | "bike"; label: string; sub: string; intent: Intent; section: SectionKey }`, max 8, case-insensitive on order no/name/phone/email, product name/category, bike title/brand; customers derived from orders by phone (one hit per phone).
- Layout: sidebar 248 px (collapsed 72 px, `localStorage["admin.sidebar"]`), ≥1024 px only; below that a top bar with menu button opening the sidebar as a left drawer (Scrim from `Panel.tsx`, closes on navigate/Esc). Bottom of the sidebar: logged-in user, Log out, and a "View website" link (`/`, new tab). Badges: orders = pending count (pulsing red, as today), bookings = new count, products = low-stock count (warn colour). Active item: `layoutId` sliding yellow bar + subtle panel background. Top bar: section title, SearchBox (Ctrl/⌘+K focuses; ↑/↓/Enter/Esc), NewMenu (Add product, Add bike, New purchase, Add supplier → `go(section, intent)`). Section content wrapped in `AnimatePresence mode="wait"` keyed by section (fade + 8 px slide, 200 ms). Bikes and bookings data are loaded by the shell once (for search + badges) and passed down; orders refresh every 30 s as today.

- [ ] **Step 1: Write failing tests** — `sectionFromPath("/admin") === "dashboard"`, `("/admin/orders") === "orders"`, `("/admin/orders/") === "orders"`, `("/admin/nope") === "dashboard"`; `searchAll("ps-1001", data)[0]` is `{ kind: "order", section: "orders", intent: { type: "findOrder", term: "PS-1001" } … }`; `searchAll("0171", data)` contains exactly one `customer` hit for a phone with 2 orders; `searchAll("", data)` is `[]`.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** sections, search, shell components, and the intent props in the five section components (each handles its intents in a `useEffect` then calls `onIntentDone`).
- [ ] **Step 4: Run** unit tests + tsc — Expected: PASS.
- [ ] **Step 5: Browser check** (dev server, Playwright from `.shots/`): log in at `/admin/orders` → lands on Orders; sidebar click changes URL and keeps orders loaded (no reload request); back button returns; 390 px: menu button opens drawer; Ctrl+K + "PS" + Enter jumps to Orders with the term filled; "+ New → Add product" opens the product drawer.
- [ ] **Step 6: Commit** `feat(admin): sidebar app with URLs, search and quick actions`.

### Task 6: Dashboard UI

**Files:**
- Create: `src/modules/dashboard/components/DashboardPage.tsx`, `RangeBar.tsx`, `KpiCard.tsx`, `CountUp.tsx`, `Sparkline.tsx`, `SalesChart.tsx`, `NeedsAttention.tsx`, `StatusBar.tsx`, `RecentOrders.tsx`, `UpcomingBookings.tsx`, `TopProducts.tsx`, `MoneyStrip.tsx`, `QuickActions.tsx`, `Skeleton.tsx`
- Create: `src/modules/dashboard/range.ts`
- Test: `tests/unit/dashboard-range.test.ts`

**Interfaces:**
- Consumes: `GET /api/dashboard` (Task 4), `go(key, intent)` (Task 5), `PUT /api/orders/:id` for Confirm, `/api/orders/:id/invoice` (Task 2), `DatePicker`.
- Produces: `rangeFor(preset: "today" | "7d" | "30d" | "month" | "year", today: string): { from: string; to: string }` (7d = today−6..today; 30d = today−29..today; month = 1st..today; year = Jan 1..today); `DashboardPage({ go, toast, onOrdersChanged })`.
- Before writing any chart code, read the `dataviz` skill and follow it (palette from theme tokens: sales = brand, profit = success; one accessible tooltip; axis labels muted).
- Behaviour per spec §2: default preset 30d; Custom shows two DatePickers (`max` = today, "to" `min` = "from"); fetch on change, keep showing the previous data dimmed while loading after the first load; first load shows skeletons. KPI change chip: `▲ 12%` success / `▼ 8%` danger; hidden when `prev === null`; `prev === 0` → hidden too (avoid `Infinity%`). Confirm button calls the API, toasts `"PS-1001 is now Confirmed"`, removes the row with an exit animation, and calls `onOrdersChanged()`. Restock → `go("suppliers", { type: "newPurchase", productId })`; Edit → `go("products", { type: "editProduct", id })`. Invoice icon = `<a href="/api/orders/{id}/invoice" download>`. Grid: 4 KPI cards (2×2 under 760 px) · chart (2/3) + Needs attention (1/3) · status bar + recent orders · upcoming bookings + top products · money strip + quick actions. Motion: stagger children 50 ms, CountUp 600 ms ease-out, chart bars grow from 0 height, sparkline `pathLength` 0→1.

- [ ] **Step 1: Write failing tests** — `rangeFor("7d", "2026-12-05")` → `{ from: "2026-11-29", to: "2026-12-05" }`; `"month"` → `from "2026-12-01"`; `"year"` → `from "2026-01-01"`; `"today"` → from = to = today.
- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** `range.ts` and the components; mount `DashboardPage` for section `dashboard` in `AdminApp`.
- [ ] **Step 4: Run** unit tests + tsc — Expected: PASS.
- [ ] **Step 5: Browser check** at 1280 px and 390 px against today's empty Supabase (Review Focus 3: zeros + empty sentences), and with mocked `/api/dashboard` data (Playwright `page.route`) showing all widgets filled; Custom range picker; reduced motion (`page.emulateMedia({ reducedMotion: "reduce" })`) shows final numbers immediately.
- [ ] **Step 6: Commit** `feat(dashboard): dashboard home with KPIs, chart and action lists`.

### Task 7: Bookings and Reports sections, invoice buttons

**Files:**
- Create: `src/modules/bookings/components/BookingsSection.tsx`, `BookingCard.tsx`
- Move: `src/modules/overview/components/OverviewTab.tsx` → used as the `reports` section (rename component to `ReportsSection`, behaviour unchanged)
- Modify: `src/modules/orders/components/OrderCard.tsx` (Download PDF button next to Print), `src/modules/customers/components/CustomersTab.tsx` (invoice link per order in the customer panel)

**Interfaces:**
- Consumes: `Booking`, `BOOKING_STATUS_LABEL`, `GET/PUT /api/bookings` (Task 1); bookings list owned by the shell (Task 5) with `setBookings`.
- Bookings UI: status filter chips with counts (All, New, Confirmed, Done, Cancelled), search (name/phone/bike/service), cards show service, bike, preferred date (`formatLong` or "Any day"), name, `tel:` phone, `mailto:` email, details, received time (`formatDateTime`), status buttons (Confirm → toast "Booking confirmed – the customer was emailed"; Done; Cancel asks `confirm()`). Cards animate in/out with `layout`.

- [ ] **Step 1: Implement** the sections and buttons; wire `bookings` and `reports` in `AdminApp`.
- [ ] **Step 2: Run** unit tests + tsc — Expected: PASS.
- [ ] **Step 3: Browser check** — Bookings page with mocked `/api/bookings` data (status change hits a mocked PUT), Reports shows the old Overview content, Download PDF on an order returns a file named `Invoice-PS-….pdf`.
- [ ] **Step 4: Commit** `feat(admin): bookings and reports sections, invoice download buttons`.

### Task 8: Final checks and docs

**Files:**
- Modify: `README.md` (admin sections, invoices, `public/fonts` licence note), `TODO.md` (note: check Worker bundle size before the Cloudflare deploy)

- [ ] **Step 1: Run** `npx tsc --noEmit`, `npx vitest run tests/unit` (PowerShell), `npx next build` — Expected: all pass; note the build's admin route size.
- [ ] **Step 2: Real end-to-end on Supabase, only with what the owner's data allows**: submit one booking from `/book` → appears on Dashboard "New bookings" and in Bookings; then ask the owner before leaving it (or mark it Cancelled and tell the owner it's there — no deletes via MCP).
- [ ] **Step 3: Commit** `docs: admin dashboard and invoices`.
