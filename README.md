# PitStop 1216 – website + stock manager

Public site at `/`, team admin at `/admin`. Built with Next.js, TypeScript and Tailwind CSS.
Data lives in PostgreSQL on Supabase, product photos in Cloudflare R2. The site runs on Cloudflare Workers.

## Where to change things

| What | File |
|---|---|
| Phone, address, hours, services, gallery, "why us" | `src/config/site.ts` |
| Colours, fonts, hero picture | `src/styles/globals.css` (top of file, `@theme`) |
| Site photos / logo | `public/images/…`, `public/logo.png` |
| Products + options, stock, orders, customers, suppliers, purchases, profit, delivery charge, bKash/Nagad | `/admin` (no code) |

## Pages

| URL | Page | Main files |
|---|---|---|
| `/` | Home: hero, offers banners, featured products (★ in admin), best sellers, featured used bikes, partner logos (admin → Suppliers → "Show as a partner"), why choose us | `src/modules/home/components/` |
| `/services` | Services: hero with facts bar, each service in detail, how it works (animated road), FAQ – all text built from `src/config/site.ts` | `src/modules/services/` |
| `/products`, `/products/<id>` | Shop and product pages | `src/modules/shop/` |
| `/bikes`, `/bikes/<id>` | Second-hand bikes: photos, specs, price, ODO, seller contact (managed in admin → Used bikes) | `src/modules/bikes/` |
| `/about` | About us, why choose us, our work | `src/modules/about/` |
| `/contact` | Contact details and message form | `src/modules/contact/` |
| `/book` | Booking form (`/book?service=…` pre-selects a service) | `src/modules/contact/components/BookForm.tsx` |

Home page banners and promo tiles: edit `BANNERS` and `PROMOS` in `src/config/site.ts`. Map pin at the bottom of every page: `mapQuery` in the same file.

## Folder map

```
src/
  app/            Pages and API routes only. Each route is a few lines that call a module.
  modules/        One folder per feature. Inside: types.ts, validation.ts, repository.ts (database),
                  service.ts (business rules) and components/ (the UI for that feature).
    admin/        Admin shell: login, header, tabs, API client, print pages
    auth/         Admin login sessions
    cart/         Cart, checkout and "order placed" drawer
    contact/      Booking, contact and enquiry forms (POST to /api/bookings and /api/contact)
    email/        Email templates + sending through Resend
    customers/    Customers built from orders
    home/         Sections of the public home page
    media/        Product photos (R2)
    orders/       Placing orders, status changes, stock moves
    overview/     Profit report
    products/     Products and their options
    purchases/    Buying stock from suppliers
    settings/     Delivery charges and payment methods
    shop/         Product cards and filters on the public site
    suppliers/    Suppliers
  components/     Shared UI: site/ (header, footer, buttons…) and admin/ (panel, table, buttons…)
  config/         site.ts – shop details and content
  db/             schema.ts (tables) and client.ts (connection to Postgres)
  lib/            Small helpers: formatting, input cleaning, dates, HTTP
  styles/         globals.css – Tailwind and the brand colours
  types/          Cloudflare bindings
tests/
  unit/           Fast tests for the rules (npm test)
  smoke/          API tests against a running server (npm run test:smoke)
  fixtures/       Demo data for screenshots (npm run db:seed)
drizzle/          SQL migrations made from src/db/schema.ts (npm run db:generate)
scripts/          Screenshot + compare tools (npm run verify:ui)
  db/             Database scripts: migrate, seed, one-time copy from the old D1 database
```

## Commands

| Command | What it does |
|---|---|
| `npm run db:local` | Start a local Postgres (PGlite, no Docker needed) on port 54322. Leave it running |
| `npm run dev` | Run locally at http://localhost:3000 (settings come from `.env`, see below) |
| `npm test` | Unit tests |
| `npm run test:smoke` | API tests (needs `npm run dev` running; changes the local database) |
| `npm run db:migrate` | Create/update the tables in the database `DATABASE_URL` points to |
| `npm run db:seed` | Load the demo data (local database only; wipes it first) |
| `npm run db:generate` | After changing `src/db/schema.ts`: write the new migration into `drizzle/` |
| `npm run db:copy-d1` | One-time copy of the old Cloudflare D1 data into Postgres (see the top of `scripts/db/copy-from-d1.ts`) |
| `npm run typecheck` | TypeScript check |
| `npm run verify:ui` | Loads demo data, takes screenshots and compares them with `.baseline/` |
| `npm run deploy` | Build and deploy to Cloudflare |

## Local setup

`.env` (not in git) holds the local settings. It already points at Supabase; only the password has to be filled in:

```
USERS=admin:admin123
DATABASE_URL=postgresql://postgres.xgvwydspvoficrhvidst:YOUR-PASSWORD@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require
```

Emails (optional locally; without them the site works and just logs "email skipped"):

```
RESEND_API_KEY=re_...
EMAIL_FROM="PitStop 1216 <orders@your-domain.com>"
SHOP_EMAIL=pitstop1216r@gmail.com   # where new orders, bookings and messages go (default: SITE.formEmail)
```

To work on the local test database instead, swap in the commented `DATABASE_URL=postgres://postgres:postgres@127.0.0.1:54322/postgres` line.

Local test database, first run: `npm run db:local` in one terminal, then `npm run db:migrate` and `npm run db:seed`, then `npm run dev`.
Stop the local database with Ctrl+C. If it ever refuses to start, delete the `.pglite` folder and repeat the first-run steps.

## Production (Supabase)

- `DATABASE_URL` is the Supabase **transaction pooler** URL (Supabase dashboard > Connect > Transaction pooler, port 6543)
  with `?sslmode=require` at the end. Save it once with `npx wrangler secret put DATABASE_URL`.
- Run `npm run db:migrate` with that URL (`DATABASE_URL=... npm run db:migrate`) after adding a migration, before deploying.
- Emails go through [Resend](https://resend.com): add the shop's domain there (it shows the DNS records to add),
  create an API key, then set `RESEND_API_KEY`, `EMAIL_FROM` and (optionally) `SHOP_EMAIL` as secrets
  (`npx wrangler secret put RESEND_API_KEY` …, and in Vercel > Settings > Environment Variables).
  Customers get an email when they order, book or send a message, and when an order is confirmed, shipped,
  delivered or cancelled; the shop gets every new order, booking and message, and can reply straight to the customer.
- Row Level Security is on for every table with no policies, so the Supabase Data API cannot read anything.
  The site connects as the database owner and is not affected.
