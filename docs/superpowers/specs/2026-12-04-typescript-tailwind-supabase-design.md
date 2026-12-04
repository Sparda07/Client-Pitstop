# PitStop 1216: TypeScript + Tailwind + Supabase migration (design)

Date: 2026-12-04

## Why

The owner finds the current file structure hard to understand. Later work is already planned: new modules, animations and email features. Before that, the codebase needs a clean, modern layout where each part is easy to find. The owner also wants the database to be PostgreSQL, hosted on Supabase.

## Goals

- Move every source file to TypeScript (`.ts` / `.tsx`) with `strict` mode on.
- Move all styling to Tailwind CSS (v4), written as utility classes in the components.
- Use a feature-based module layout. Each domain gets its own folder for types, database access, validation and UI.
- Move the database from Cloudflare D1 (SQLite) to PostgreSQL on Supabase, using Drizzle ORM.
- Provide a one-time script that copies the existing D1 data into Supabase.

## Non-goals

- No new features, modules, animations or email changes. Those come later.
- No change to the hosting platform. The site stays on Cloudflare Workers through OpenNext.
- No change to admin login. It stays the `USERS` secret plus the signed cookie, not Supabase Auth.
- No change to image storage. Photos stay in R2 and are served at `/img/<key>`.

## Anti-goals (failure even if it "works")

- Any visible change to the public site or the admin panel: colours, fonts, weights, spacing, text, layout, breakpoints or behaviour.
- Any change to content in `SITE`, `SERVICES`, `GALLERY`, `TRUST` or `FALLBACK_PRODUCTS`.
- Any change to API request or response shapes. The browser code and stored carts must keep working; the cart's localStorage key stays `pitstop-cart`.
- Any business-rule change: price, stock, delivery or TrxID checks, stock moves on status change, purchase stock and cost updates, `PS-`/`PU-` numbering, or the bot honeypot.
- Leaving the owner with a structure that is still hard to read: deep nesting, vague names, or one big file.

## Constraints

- Runtime: Cloudflare Workers with `nodejs_compat`. A Postgres client must be created per request, because Workers cannot reuse I/O objects across requests.
- Tailwind v4 needs exactly one CSS entry file and a `postcss.config.mjs`. These are the only allowed non-TS code files, besides `next-env.d.ts`, which Next.js generates.
- No local Postgres or Docker is installed. Development uses a Supabase cloud database through `DATABASE_URL` in `.dev.vars`.
- No git repo exists today. Run `git init` and commit the current state before any change, as a rollback point.

## Approaches considered

1. **Feature modules (chosen).** Use `src/modules/<domain>/` with types, repository, validation and components together. One folder explains one feature, and adding a feature means adding a folder. The owner agreed.
2. **Layer folders** (all repositories together, all components together). Rejected because one feature would be spread across 4 or 5 places, which is the confusion the owner wants to remove.

Database host:

1. **Supabase + stay on Cloudflare (chosen by the owner).**
2. Neon + Cloudflare: similar, not chosen.
3. Leave Cloudflare for a VPS: largest change, not chosen.

Styling:

1. **Tailwind utilities in JSX, with theme tokens in `@theme` (chosen).**
2. `@apply` component classes in CSS: rejected, because it keeps a large CSS file and defeats the purpose.

## Design

### Folder layout

```
src/
  app/                         routing only; thin handlers that call modules
    (site)/layout.tsx, page.tsx
    (admin)/layout.tsx, admin/page.tsx
    api/<same routes as today>/route.ts
    img/[key]/route.ts
  modules/
    auth/        session.ts (sign/verify cookie), guard.ts (requireUser), login/logout/me handlers
    products/    types.ts, schema (in db), repository.ts, validation.ts, components/ (ProductsTab, Shop, ProductCard)
    orders/      types.ts, repository.ts, service.ts (place order, change status), validation.ts, components/ (OrdersTab)
    customers/   service.ts (group orders by phone), components/ (CustomersTab)
    suppliers/   types.ts, repository.ts, validation.ts, components/ (SuppliersTab)
    purchases/   types.ts, repository.ts, service.ts, components/
    settings/    types.ts, repository.ts, components/ (SettingsTab)
    overview/    service.ts (profit report), components/ (OverviewTab)
    cart/        CartProvider, CartDrawer, checkout form
    contact/     BookForm, ContactForm, HeroBar (formsubmit / WhatsApp)
    admin/       AdminApp shell, api client, print (invoice HTML as TS template)
  components/
    ui/          Button, Panel, Toast, shared bits
    site/        SiteHeader, Footer, section heading
  db/
    client.ts    getDb(): Drizzle + postgres.js, per request
    schema.ts    all tables (Drizzle)
  lib/
    cloudflare.ts (getEnv; the only Cloudflare-specific file), http.ts (json helpers), dates.ts, format.ts (taka, tel, wa)
  config/
    site.ts      SITE, SERVICES, GALLERY, TRUST, FALLBACK_PRODUCTS (content unchanged)
  styles/
    globals.css  @import "tailwindcss"; @theme tokens; minimal @layer base; keyframes
  types/
    env.d.ts     CloudflareEnv (DATABASE_URL, USERS, PHOTOS)
drizzle/          generated SQL migrations
scripts/
  migrate-d1-to-supabase.ts    one-time data copy
```

### Database (PostgreSQL / Supabase)

The tables, columns and meaning stay as in `schema.sql`:

- **Tables:** `products`, `variants`, `orders`, `settings`, `suppliers`, `purchases`. Ids become `serial` / identity. `items` becomes `jsonb`, and `stocked` becomes `boolean`.
- **Timestamps:** `created_at` becomes `timestamp` (UTC). The repositories format it back to the current string `YYYY-MM-DD HH:MM:SS`, so API responses and date maths stay the same.
- **SQLite-only SQL is rewritten:** `COLLATE NOCASE` becomes `lower(name)`, `MAX(0, x)` becomes `GREATEST(0, x)`, and `last_row_id` becomes `RETURNING id`.
- **Batches become transactions:** places that used `d.batch` (atomic) use `db.transaction`.
- **Connection:** postgres.js through the Supabase transaction pooler (port 6543, `prepare: false`).
- **Old SQL files:** the D1 files (`schema.sql`, `upgrade-variants-suppliers.sql`, `fix-old-image-links.sql`) are replaced by Drizzle migrations. The old-image-link fix is applied inside the data-migration script.

### Styling

- **Theme tokens:** the current CSS variables (`--y`, `--r`, `--o`, `--g`, `--bg`, `--p`, `--p2`, `--line`, `--t`, `--m`, weights, hero image) become `@theme` tokens with the same values.
- **Site vs admin base styles:** the two differ (body weight 300 with 1rem/1.7, versus 400 with .95rem/1.5). Each layout sets them through `body` classes.
- **Fonts:** `next/font/google` loads Inter and Hind Siliguri with the same families and weights.
- **Breakpoints:** media queries move to arbitrary Tailwind breakpoints that match today's values (`max-[900px]`, `max-[560px]`, `max-[700px]`, `max-[640px]`).
- **Base layer:** keyframes (shake, in, sh, fade, slidein, bump) and reduced-motion rules live in `globals.css`.
- **Print page:** keeps its own inline CSS string, because it opens in a separate window.

### Verification

- `tsc --noEmit` passes and `next build` passes.
- **Visual check:** screenshot the old site and the new site at desktop and mobile widths, for `/`, the cart drawer, the admin login and each admin tab. Compare them side by side.
- **API smoke test:** login, product CRUD with variants, placing an order, order status changes and stock moves, supplier and purchase flows, settings, overview.

## Needed from the owner

- A Supabase project's connection string (transaction pooler URL), for `.dev.vars` and as a Cloudflare secret.
- Whether live D1 data exists that must be copied over (see open questions).

## Left to the builder

- Exact component splits inside each module.
- Naming of small helpers.
- How to express each CSS rule in Tailwind, as long as the screenshots match.
