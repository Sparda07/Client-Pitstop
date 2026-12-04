# PitStop 1216 – website + stock manager

Public site at `/`, team admin at `/admin`. Built with Next.js, TypeScript and Tailwind CSS.
Data lives in Cloudflare D1, product photos in R2.

## Where to change things

| What | File |
|---|---|
| Phone, address, hours, services, gallery, "why us" | `src/config/site.ts` |
| Colours, fonts, hero picture | `src/styles/globals.css` (top of file, `@theme`) |
| Site photos / logo | `public/images/…`, `public/logo.png` |
| Products + options, stock, orders, customers, suppliers, purchases, profit, delivery charge, bKash/Nagad | `/admin` (no code) |

## Folder map

```
src/
  app/            Pages and API routes only. Each route is a few lines that call a module.
  modules/        One folder per feature. Inside: types.ts, validation.ts, repository.ts (database),
                  service.ts (business rules) and components/ (the UI for that feature).
    admin/        Admin shell: login, header, tabs, API client, print pages
    auth/         Admin login sessions
    cart/         Cart, checkout and "order placed" drawer
    contact/      Booking + contact forms (emailed via formsubmit.co)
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
  db/             schema.ts (tables) and client.ts (connection)
  lib/            Small helpers: formatting, input cleaning, dates, HTTP
  styles/         globals.css – Tailwind and the brand colours
  types/          Cloudflare bindings
tests/
  unit/           Fast tests for the rules (npm test)
  smoke/          API tests against a running server (npm run test:smoke)
  fixtures/       Demo data for screenshots (npm run db:seed)
scripts/          Screenshot + compare tools (npm run verify:ui)
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Run locally at http://localhost:3000 (admin login comes from `.dev.vars`, e.g. `USERS=admin:admin123`) |
| `npm test` | Unit tests |
| `npm run test:smoke` | API tests (needs `npm run dev` running; changes the local database) |
| `npm run typecheck` | TypeScript check |
| `npm run verify:ui` | Loads demo data, takes screenshots and compares them with `.baseline/` |
| `npm run deploy` | Build and deploy to Cloudflare |

First local run: `npx wrangler d1 execute pitstop --local --file=schema.sql` creates the tables.
