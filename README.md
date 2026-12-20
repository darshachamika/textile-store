# Textile Store

A Sri Lankan dress store built with Next.js App Router and the MongoDB Node driver. Luma is a working name. The first milestone renders four sample dresses and LKR prices. With MongoDB configured, the catalog reads active products from the database on each request.

[Project plan and database design](docs/PLAN.md)

## Run locally

Use Node.js 24 and npm. From the repository root run:

    npm ci
    npm run dev

Open http://localhost:3000. Without MONGODB_URI the app uses the local sample catalog. No customer photos are collected.

## Enable MongoDB

1. Copy .env.example to .env.local. Set MONGODB_URI to a local MongoDB or Atlas connection and choose a development database with MONGODB_DB. Keep the file private.
2. Run npm run seed. This creates indexes and inserts missing sample products without replacing existing products. Use a development database only.
3. Restart npm run dev. The page label changes from Sample catalog to Dress collection. Change a product price in MongoDB and refresh to verify. A connection failure surfaces an error instead of silently switching to sample data.

Run npm test and npm run build before merging. Use npm start after building.

## Scope

AI try-on, authentication, inventory management, orders and payments are planned. This starter does not accept purchases. The generated product images, sizes and prices are examples.

## Coastal storefront

[Competitive review, interface and roadmap](docs/STOREFRONT.md)

The demo includes search, filters, a local wishlist and bag, and simulated checkout. For a static sample-only build set LUMA_PREVIEW=1 before npm run build and serve out/. Leave it unset for a database-backed server. Use a fresh development database for the COAST collection to avoid mixing legacy DRESS samples. Virtual try-on is a roadmap feature.
