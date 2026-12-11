# حانوت · Hanut

A multi-vendor marketplace in the shape of Nazmly: merchants open their own shop, run it from a dashboard, and shoppers buy across all of them in one cart. Arabic RTL first, English switch, Supabase-ready schema, demo payments.

![Home](docs/screenshots/home-ar.png)

## The visual direction, in one line

**A printed souq ledger**: pine ink on sage paper, saffron stamps, ticket-stub receipts with notched edges, tabular figures and mono meta labels — deliberately not the graphite/indigo editorial look of the courses platform, and not the cream template look of the old sites.

## What is in the build

**Shopper**
- Home with hero, categories, picked products, shop strip and a worked "one order, three shops" receipt
- Market with category, shop, price and stock filters plus sorting
- Shop storefront with products, about and shipping/returns tabs
- Product page with variants, stock, quantity, reviews, related items
- Cart that splits by shop, with per-shop shipping and free-shipping thresholds
- Checkout with delivery details, three payment methods (demo) and a split summary
- Order confirmation with one block per merchant

**Merchant hub** (`/dashboard`, sign in as the merchant persona)
- Overview: sales, orders, average order, commission, 14-day chart, recent orders, low stock, best sellers, available balance
- Products: list, search, create/edit with variants (label, SKU, price, stock), publish/draft, delete
- Orders: status tabs, order detail with line items, commission and net, status moves (confirm → ship → deliver) and cancel
- Payouts: available vs awaiting delivery, commission, payout history, request payout
- Settings: shop identity, copy, city, shipping fee, free-shipping threshold, return window

**Admin** (`/admin`)
- Overview: GMV, commission, active merchants, orders, 14-day chart, pending shop applications (approve/reject), biggest shops
- Merchants: every shop with products, sales, editable commission rate, activate/suspend
- Orders: every order on the platform with its merchants and commission
- Payouts: commission per shop, payout ledger, mark paid

**Demo sign-in** at `/login` — pick a card, no passwords:

| Role | Account | What you see |
| --- | --- | --- |
| Shopper | سلمى منصور · 0100 000 0001 | the market, cart, checkout, orders |
| Merchant | نور الشريف · 0100 000 0002 | the بيت الطين shop: products, orders, payouts, settings |
| Platform admin | إدارة حانوت · 0100 000 0003 | every shop, order, commission and payout |

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5178
npm run build      # production build in dist/
npm run seed:sql   # regenerate supabase/seed.sql from src/data/seed.ts
```

The demo persists to `localStorage` (`hanut.demo.db.v1`). Clear it, or call `resetDemo()`, to get the seed back.

## Screens

| Market | Product |
| --- | --- |
| ![Market](docs/screenshots/market-ar.png) | ![Product](docs/screenshots/product-ar.png) |

| Merchant hub | Admin |
| --- | --- |
| ![Merchant hub](docs/screenshots/merchant-hub.png) | ![Admin](docs/screenshots/admin.png) |

English (LTR) switch: ![English](docs/screenshots/market-en.png)

## Data

`src/data/seed.ts` is the single source of truth for the demo: 7 shops (one pending application), 24 products with variants and stock, 54 orders across the last 30 days, payouts and reviews. All names, phones and orders are invented.

Money is EGP. Commission is per shop (8–15%, default 12%) and is copied onto each order line at the moment of the order, so changing a rate never rewrites history.

## Supabase

`supabase/schema.sql` and `supabase/seed.sql` are ready for a fresh project:

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor (tables, enums, RLS policies, `place_order` RPC, dashboard views).
3. Run `supabase/seed.sql` (demo data; ids are fixed uuids so the demo and the database match).
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `src/config.ts`).

What the schema enforces:
- RLS everywhere: public reads only active shops and their products; a merchant sees only their own rows; admin sees all.
- Owners cannot change their own status or commission rate (trigger), only admin can.
- `place_order(...)` creates the order, the per-merchant order items, copies each shop's commission and decrements stock in one transaction.
- `merchant_sales` and `platform_summary` views back the dashboard numbers.

The UI currently runs on the local demo store. Wiring it to Supabase means replacing the action bodies in `src/data/store.tsx` with the equivalent queries and calling `place_order` at checkout — the shapes already match the tables.

## Payments

`src/config.ts` holds the payment switch. It ships as `provider: 'demo', live: false`: the checkout shows card / wallet / cash-on-delivery, marks non-COD orders paid in the demo store, and charges nothing. No merchant keys are included and none are invented. A real provider needs the account owner's keys plus a server-side webhook.

## Stack and layout

- React 18 + TypeScript + Vite, React Router
- Hand-written CSS design system (`src/styles.css`), no UI kit; logical properties so RTL and LTR share one stylesheet
- El Messiri + IBM Plex Sans Arabic for Arabic, Space Grotesk + Inter for English, self-hosted woff2 in `public/fonts`
- Product and shop artwork is generated SVG (`src/components/art.tsx`) so the demo needs no external images
- `src/data/` — types, seed, selectors, store (state, actions, demo persistence)
- `src/pages/` — shopper pages, `dashboard/`, `admin/`
- `scripts/shoot.mjs` — Puppeteer pass that walks the whole app and saves screenshots (the ones in this README)
