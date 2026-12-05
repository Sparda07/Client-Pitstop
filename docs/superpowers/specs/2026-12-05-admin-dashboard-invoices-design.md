# Admin dashboard, PDF invoices and saved bookings – design

Date: 2026-12-05 · Status: waiting for the owner's approval

## Intent

The owner wants the admin to feel like a proper, modern dashboard for the shop: everything they need
to know is visible in one place the moment they log in, every job (starting with adding a product)
can be done from there, it moves with smart animation but stays easy to use. Every website order gets
an invoice automatically, as a simple, good-looking PDF that can be downloaded.

The site is built by the owner for a client (the shop, PitStop 1216). The client's staff will use the
admin every day, often on a phone.

## Decisions taken with the owner

- Invoices are for **website orders only** (option 1). Bills for workshop jobs / walk-in sales are a
  later, separate project.
- Layout: **rebuild the admin as a sidebar app with a Dashboard home** (option 1-B), each section on
  its own URL.
- PDF: **generated on the server** (option 2-A), so the same invoice is downloadable in the admin and
  attached automatically to the customer's emails.
- **Service bookings are saved** in the database and shown in the admin (my proposal, accepted with
  "do it your way").

## Goals

1. `/admin` opens a Dashboard that answers "how is the shop doing and what needs me now?" at a glance.
2. Every existing admin job keeps working and is reachable in one or two clicks: products (add, edit,
   options, photos, stock), orders, used bikes, customers, suppliers and purchases, profit reports,
   settings — plus the new bookings list.
3. An invoice exists for every order without anyone doing anything; "Download PDF" in the admin, and
   the PDF is attached to the customer's "order received" and "order delivered" emails.
4. Modern look in the existing colours (black, panel greys, brand yellow #fdbe0a), smooth purposeful
   animation, works well on a phone.

## Non-goals

- Workshop / walk-in invoices, POS, service job cards (later project).
- Customer login (deferred, see TODO.md).
- Multiple admin roles/permissions.
- Any visible change to the public website (the booking form behaves the same; it just also saves).

## Anti-goals (would be a failure even if it "works")

- An admin that is slower or harder to use than today, or hides a job that exists today.
- Animation that gets in the way (delays clicks, janky on phones, ignores "reduce motion").
- An order or booking failing because the PDF or email failed. Invoices/emails are always best-effort,
  after the response (as emails are today with `sendLater`).
- Invented numbers: every figure on the dashboard comes from real data; empty states say so plainly.

## Constraints (from the project)

- Next.js 15 App Router, React 19, TypeScript 5.9, Tailwind v4 **without preflight** (admin element
  defaults live in `src/styles/globals.css` under `.admin`), `motion` v15, Drizzle + postgres.js on the
  Supabase transaction pooler.
- **No `Promise.all` (or any parallel queries) in DB code** — the pooler hangs; a unit test guards it.
  Client-side parallel `fetch`es to different API routes are fine (each request has its own pool).
- Must run on both **Vercel** and **Cloudflare Workers (OpenNext)**. Keep new dependencies small and
  Worker-compatible (no headless browsers, no native modules). Watch the Worker bundle size.
- Admin auth stays as is (`USERS` secret + signed cookie, `requireUser` in every admin API route).
- Colours are the theme tokens: brand, danger, warn, success, page, panel, raised, line, ink, muted, soft.
- `MotionConfig reducedMotion="user"` already wraps the admin; keep it.
- Dates: stored UTC, shop works in Dhaka time (`src/lib/dates.ts`); date-only helpers in
  `src/lib/calendar.ts`; the shared `DatePicker` component exists.
- Smoke tests leave rows in Supabase — don't run them against Supabase without asking.

## Approaches considered

**Dashboard layout**
- A. Keep the top tab bar, replace only the Overview tab with a richer dashboard. Least work, but
  doesn't feel new and badges/quick actions have nowhere to live.
- **B. Sidebar app + Dashboard home, each section on its own URL (chosen).** Room for counts/badges
  per section, a search across everything, quick actions; matches the site's move to real URLs.
- C. One long page with every section stacked. Rejected: crowded and slow, contrary to "user friendly".

**Invoice PDF**
- **A. Server-side with a small pure-JS PDF library (chosen)** — one generator for download and email
  attachment; works on Vercel and Workers.
- B. Browser-only (html → PDF in the admin). Simpler, but can't attach to emails, so "auto" is half done.
- (Headless-browser rendering was ruled out: not available on Workers.)

## Design

### 1. Admin shell and navigation

- Real URLs: `/admin` (Dashboard), `/admin/orders`, `/admin/bookings`, `/admin/products`,
  `/admin/bikes`, `/admin/customers`, `/admin/suppliers`, `/admin/reports`, `/admin/settings`.
  Back/forward buttons work; reloading a URL opens that section. Login still happens at `/admin`
  (any admin URL shows the login form when logged out and returns to the same URL after login).
- **Sidebar** (desktop ≥ 1024px): logo + "Stock manager" label, nav items with icons, live badges
  (pending orders, new bookings, low-stock count), active item marked with the sliding yellow
  indicator used in today's tabs; can collapse to icons only (remembered in localStorage); user name
  and Log out at the bottom; "View website" link.
- **Phone/tablet**: a top bar with a menu button that slides the same sidebar in as a drawer
  (closes on navigation / outside tap / Esc).
- **Top bar** (all sizes): page title, a **search box** (Ctrl/⌘+K focuses it) that searches orders
  (number, name, phone, email), products, customers and bikes from the data already loaded and jumps to
  the result, and a "+ New" menu (Add product, Add bike, New purchase, Add supplier).
- Section changes animate (short fade/slide); the existing product/bike/supplier drawers and panels
  are reused as they are.

### 2. Dashboard (`/admin`)

Range switcher at the top: Today · 7 days · 30 days · This month · This year · Custom (two
`DatePicker`s). Default: 30 days. Everything below follows the range unless marked "now".

1. **KPI cards** (4): Sales, Orders, Net profit, Average order value. Each shows the value (count-up
   animation), the change vs the previous period of the same length (▲/▼ %, green/red; hidden when the
   previous period has no data), and a small sparkline of the daily values.
2. **Sales chart**: daily sales for the range (weekly buckets when the range is longer than ~90 days),
   bars or area in brand yellow with profit as a second series; hover/tap shows a tooltip with the
   day, sales, profit and orders. Draws in on load.
3. **Needs attention** (now): pending orders oldest first, with one-click **Confirm** (same API as the
   Orders page; stock moves as today), and bKash/Nagad orders whose payment needs checking (shows TrxID);
   new (unhandled) bookings; out-of-stock and low-stock products with a **Restock** action (opens the
   New purchase panel) and an **Edit** action (opens the product drawer).
4. **Orders by status** (range): a segmented bar + counts (pending / confirmed / shipped / delivered /
   cancelled).
5. **Recent orders** (now): last 6 with status chip, total, time, and an invoice download icon.
6. **Upcoming bookings** (now): next 7 days by preferred date, plus "any day" ones.
7. **Top products** (range): top 5 by sales with units and profit.
8. **Money and stock** (now): stock value at cost, owed to suppliers, used bikes listed / sold.
9. **Quick actions**: Add product, Add bike, New purchase, View website.

Data comes from one new endpoint `GET /api/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD` (admin only)
that runs its queries one after another and returns a typed `Dashboard` object; the maths lives in a
pure `compute` module (like `overview/compute.ts`) so it can be unit-tested. Sales/profit rules are the
same as today's Overview (only confirmed/shipped/delivered count; delivery charges excluded; old orders
without saved cost use current cost) — reuse that code rather than duplicating it.

Loading: skeleton placeholders shaped like the cards; empty states with a plain sentence
("No orders in this period yet").

### 3. Other sections

- **Orders**: today's list and cards, plus filters (status chips, search), and on each order
  **Download PDF** (new) next to Print. Customer email shown (already done).
- **Bookings** (new): list with status chips (New, Confirmed, Done, Cancelled), filter by status,
  shows name, phone (tap to call), email (mailto), bike, service, preferred date, details, received
  time. Changing status to **Confirmed** emails the customer ("Your booking is confirmed for …");
  other changes send nothing.
- **Reports**: today's Overview tables (profit by month / product, purchases by supplier) move here
  unchanged, with the same range switcher.
- **Products, Used bikes, Customers, Suppliers, Settings**: unchanged behaviour, restyled only where
  needed to sit in the new shell.

### 4. Saved bookings

- New table `bookings`: id, name, phone, email, bike, service, date (text "YYYY-MM-DD" or ""),
  details, status (`new` | `confirmed` | `done` | `cancelled`, default `new`), created_at. New Drizzle
  migration (0003), applied to Supabase with `npm run db:migrate`. RLS on, no policies (same as the
  other tables).
- `POST /api/bookings` saves the booking, then sends the emails as today. If saving fails the visitor
  gets an error (as with orders).
- Admin API: `GET /api/bookings` (admin), `PUT /api/bookings/[id]` (admin, status).

### 5. Invoices

- **Number**: the order number (PS-1001) is the invoice number — one order, one invoice, nothing extra
  to store. "Auto" = it exists from the moment the order is placed.
- **PDF content** (A4, simple): shop logo + name, tagline, address, phones, email; big "INVOICE",
  invoice no, date, a status stamp — **PAID** (delivered; or bKash/Nagad once confirmed/shipped),
  **UNPAID** (cash on delivery not yet delivered; or payment not yet confirmed), **CANCELLED**;
  "Bill to" (name, phone, email, address, district, Inside/Outside Dhaka); payment method and TrxID;
  items table (#, item + option, qty, unit price, amount); subtotal, delivery, total; a short thank-you
  line and the opening hours. Black text, one thin brand-yellow accent bar; numbers right-aligned;
  amounts with "৳".
- **Font**: one open-licence font file (OFL) with Latin, the ৳ sign and Bangla letters, stored under
  `public/fonts/` and embedded (subset) into each PDF. Known limit: the PDF library doesn't do Bangla
  conjunct shaping, so a Bangla name may print with separated letters; checkout labels are English and
  almost all entries are English, so this is accepted for now.
- **Where it's generated**: `src/modules/invoices/` — `invoiceData(order)` (pure: status stamp, rows,
  totals; unit-tested) and `renderInvoicePdf(data, assets)` (bytes). The font and logo are loaded in a
  way that works on both Vercel and Workers (e.g. fetched from the site's own `/fonts/…` and `/logo.png`
  URLs via the request origin, cached in memory) — builder's call, as long as both platforms work.
- **Download**: `GET /api/orders/[id]/invoice` (admin only) → `application/pdf`,
  `Content-Disposition: attachment; filename="Invoice-PS-1001.pdf"`. Buttons in Orders, order card,
  Dashboard recent orders, and the customer panel's order list.
- **Email**: the customer's "We received your order" and "was delivered" emails get the PDF attached
  (Resend `attachments`, base64). Generated inside `sendLater`, so a PDF failure only logs and the
  email still goes without the attachment.
- The old browser **Print** stays for the invoice too (some shops print on paper).

### 6. Look and motion

- Cards: panel background, 1px line border, 14–18px radius, soft inner glow on hover; brand yellow used
  for the primary number/action only; success/danger for up/down.
- Motion (all through `motion`, all honouring reduced motion): staggered fade-up of cards on first
  load, count-up numbers, chart bars/area grow in, sparklines draw, sidebar indicator slides, drawer
  slides, list items animate in/out on status change, skeleton shimmer while loading. Durations short
  (150–400 ms); nothing blocks input.
- Phone: one column, KPI cards 2×2, chart full width with horizontal scroll avoided, tap targets ≥ 40px.

## Testing

- Unit: dashboard compute (ranges, previous-period change, daily/weekly buckets, needs-attention lists),
  invoice data (status stamp rules, totals), PDF render returns bytes starting with `%PDF` and contains
  the invoice number, booking validation + status rules, the no-parallel-queries guard still passes.
- Smoke (local PGlite only): bookings save/list/status, invoice download returns a PDF, dashboard
  endpoint shape.
- Browser: dashboard at 1280px and 390px, sidebar collapse/drawer, search jump, confirm from dashboard,
  PDF download opens correctly, reduced-motion check.

## Calls made while reviewing (builder questions settled without the owner)

- **Orders KPI** = orders that count as sales (confirmed/shipped/delivered), same as today's Overview;
  **Average order value** = sales ÷ that count. "Orders by status" counts every order placed in the range.
- **Previous period** = the same number of days just before the range (Today → yesterday).
- **Bookings are never deleted** from the admin; "Cancelled" is the way to drop one (keeps a record).
- **Invoices use the items saved on the order** (name, option, price at the time), so later product
  edits or deletions never change an old invoice.
- **Upcoming bookings** use the Dhaka date (`todayDhaka`).
- If the Worker bundle grows past the Cloudflare limit because of the PDF library, keep the
  download and email attachment working on Vercel and raise it with the owner before the Cloudflare
  deploy (deploy is a later task anyway).

## Left to the builder

- Chart drawing (hand-made SVG with `motion` preferred over a chart library, to keep the bundle small).
- Exact PDF library (must be pure JS and Worker-compatible, e.g. pdf-lib + fontkit) and how font/logo
  bytes are loaded on each platform.
- Component split inside `src/modules/dashboard/`, `src/modules/bookings/`, `src/modules/invoices/`,
  and the shell under `src/modules/admin/`.
- Whether search uses already-loaded data only or a small API (already-loaded is enough today: ≤300
  orders, products, customers, bikes).
