# Boot Zone

An original footwear storefront inspired by the shopping flow of Campus Shoes, with a starter inventory and order-management backend. The linked `morluto/rea` project is a reverse-engineering toolkit, not an existing storefront; this app was built independently. Demo product images are AI-generated and demo stock and prices are not real.

## Run locally

Requires **Node.js 22.13+**. Copy `.env.example` to `.env.local`, set a strong `ADMIN_PASSWORD` and a random `ADMIN_JWT_SECRET` of at least 32 characters, then:

```sh
npm install
npm run dev
```

Visit `/` for the storefront and `/admin` for management. A SQLite database is created and seeded on first run at `data/bootzone.sqlite`. This database is **only suitable for development or a single server with a persistent disk**. On Vercel, the storefront displays a read-only sample catalogue; order placement, order lookup, admin data and inventory sync are disabled until the application is migrated to persistent storage. It is not suitable for Vercel serverless functions, multiple instances, or production deployment without migrating to a managed transactional database. Back it up before replacing or deploying.

## What works

- Browse/search/filter and sort sample products (including by price and availability), save favourites and recently viewed products in the browser, use the fit guide, choose a size, and either add it to the bag or use Buy Now for a separate cash-on-delivery checkout. Buy Now preserves the existing bag. Customers can check store-updated order status with their order reference and phone number; live courier tracking is not connected. The bag flags stale prices, missing items and insufficient stock when the catalog loads. The server validates input, rejects prices that have changed since selection, computes totals and atomically decrements total product stock; sizes are selections only, not separately tracked inventory.
- Password-protected admin shows orders, allows status changes, lists low-stock products (5 or fewer) and approves an HTTPS image URL for unpublished products. Changing an order to cancelled does not restore stock automatically; reconcile it manually.
- Manual Swipe sync uses the documented [v2 product list API](https://developers.getswipe.in/api-reference/product-v2/get-list-of-items), pages at Swipe's documented rate, matches by Swipe ID, updates price and stock, and leaves new products unpublished pending image approval. Set `SWIPE_API_KEY` in the server environment. New Swipe item IDs must not collide with existing SKUs.
- `/api/swipe/webhook` validates Swipe's HMAC-SHA256 `X-Signature` over the raw body, deduplicates inventory events and applies stock movements. Set `SWIPE_WEBHOOK_SECRET`. Sync products before enabling webhooks. Reconcile via sync periodically; webhooks and sync can race, and inventory from website orders is not pushed back to Swipe.
- `/api/cron/sync` accepts `Authorization: Bearer <CRON_SECRET>` for an external scheduler. No scheduler is bundled.

## Important limitations before launch

This is a starter, **not a production-ready store**. Do not use it to accept real orders until a persistent multi-instance database, inventory reconciliation with Swipe (including two-way sales, variant/size stock, concurrency and webhook ordering), payment gateway, order-lookup abuse protection, admin login rate limiting, privacy policies, returns/shipping rules, monitoring, backups and deployment security are implemented and tested. Admin cancel does not restore stock. The demo contains generated product photos and placeholder prices; remove or replace demo listings before selling. There is no automatic Google image search or claim of image rights: source images you are licensed to use and approve them manually. A live Swipe account, API key, webhook secret and end-to-end sandbox test are required; no third-party connection is preconfigured. We do not copy Campus branding or assets.
