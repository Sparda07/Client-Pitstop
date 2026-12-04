# PitStop 1216 – Next.js version

Public site at `/`, team admin at `/admin`. Data lives in Cloudflare D1, product photos in R2.

## Where to change things
| What | File |
|---|---|
| Phone, address, hours, services, gallery, "why us" | `src/lib/site.js` |
| Site photos / logo | `public/images/…`, `public/logo.png` |
| Colours, hero picture | `src/app/(site)/globals.css` (top of file) |
| Products + options, stock, orders, customers, suppliers, purchases, profit, delivery charge, bKash/Nagad | `/admin` (no code) |
