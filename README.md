# Boot Zone — Automated Inventory-to-eCommerce

An automated inventory-to-eCommerce system for the **Boot Zone** footwear store. It pulls
products, stock and prices from the **Swipe** billing app, auto-finds product images, and
publishes them to a storefront where customers can order. Modeled on the Campus Shoes
layout/features but with original Boot Zone branding (logo, design, copy — no trademarked
assets).

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Prisma 5.22** + **PostgreSQL** (Vercel Postgres / Neon in production; local Postgres 16 via docker-compose)
- **Tailwind CSS** for styling
- **jose** JWT auth (httpOnly cookie) + **scrypt** password hashing
- **Razorpay** + **Cash on Delivery** payments
- **Google Custom Search API** for product images
- **Swipe REST API** for inventory sync

## Features (mapped to requirements)

| Requirement | Where |
|---|---|
| Auto product upload from Swipe | `src/lib/sync.ts` → `/api/swipe/sync`, `/api/cron/sync` |
| Auto stock update | sync engine + `/api/swipe/webhook` (inventory webhooks) |
| Auto price update | sync engine (price from Swipe `unit_price`) |
| Duplicate detection | dedupe by `swipeProductId` then normalized name |
| Google image search | `src/lib/images.ts` → `/api/image-search` |
| Manual approval | image approval queue (`/admin/approvals`) before publish |
| Order management | `/api/checkout`, `/api/orders`, `/admin/orders` |
| Low-stock alerts | `src/lib/sync.ts` `handleStockAlert` → StockAlert + notify |
| Razorpay + COD | `/api/checkout`, `/api/orders/[id]/verify`, `/api/razorpay/webhook` |

## Architecture

```
Swipe billing app
   │  Products v2 + Inventory v2 + webhooks
   ▼
Sync engine (src/lib/sync.ts)  ──  fetch → dedupe → map → image-find → low-stock alert
   │
   ▼
Prisma / Postgres  ──  Product, Order, SyncLog, StockAlert, Setting
   │
   ▼
Storefront (Next.js App Router)
   ├── /                home (hero, categories, bestsellers, new, sale)
   ├── /products        filterable/searchable catalog
   ├── /collections/[category]
   ├── /search?q=
   ├── /product/[slug]  detail (sizes, qty, add-to-cart, buy-now)
   ├── /cart, /checkout (Razorpay + COD), /track-order, /account
   └── /admin           login, dashboard, products, approvals, sync, orders, alerts, settings
```

## Setup

1. **Install**
   ```bash
   npm install
   ```

2. **Configure** — copy `.env.example` → `.env` and fill in:
   - `DATABASE_URL` — Vercel Postgres / Neon connection string
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_JWT_SECRET`
   - `SWIPE_API_KEY`, `SWIPE_WEBHOOK_SECRET`, `SWIPE_MODE=live|demo`
   - `GOOGLE_CSE_API_KEY`, `GOOGLE_CSE_ENGINE_ID`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - `CRON_SECRET` (Vercel cron), `RESEND_API_KEY` (email alerts, optional)

3. **Database** (local)
   ```bash
   docker compose up -d          # Postgres 16 on :5432
   npx prisma migrate dev        # or: npx prisma db push
   npx prisma db seed
   ```

4. **Run**
   ```bash
   npm run dev      # http://localhost:3000
   ```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm run start` | production build / start |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:generate` | generate Prisma client |
| `npm run db:migrate` / `db:push` | apply migrations / sync schema |
| `npm run db:seed` | seed admin + demo products |
| `npm run db:studio` | Prisma Studio |

## Sync & approval flow

- On sync, new Swipe products get auto-searched via Google CSE. If
  `IMAGE_APPROVAL_REQUIRED=true` (default), `imageStatus` stays **pending** and the product
  is **not published** until an admin approves the image in **Image Approvals**. Without a
  Google CSE key, a placeholder image is used.
- Stock/price changes update live. Stock hitting the low-stock threshold (default **5**,
  configurable in **Settings**) creates a `StockAlert` and fires a notification.
- `/api/cron/sync` runs every **15 minutes** on Vercel (see `vercel.json`) using the
  `CRON_SECRET` Bearer token. Swipe inventory webhooks hit `/api/swipe/webhook` for near-real-time
  stock updates.

## Deployment (Vercel + Neon)

1. Push the repo, connect the project to Vercel.
2. Create a Neon Postgres project, set `DATABASE_URL` as a Vercel env var.
3. Add all env vars from `.env.example` in Vercel (Vercel cron uses `CRON_SECRET`).
4. Run `npx prisma migrate deploy` in a Vercel build step or via CLI, then `npm run db:seed`.

## IP / legal note

This project reproduces the **layout, UX and features** of an existing storefront for
engineering purposes, using **original branding** (Boot Logo, Boot Zone name, custom copy and
layout). No logos, photos, or text from the reference store are used. Product imagery comes
from Google Custom Search with a manual-approval gate; only licensed/owned images should be
published.
