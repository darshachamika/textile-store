# Delivery plan

## Shopper experience

A shopper selects a dress and taps Try on me. After consent, they upload one front-facing, full-length picture. The service returns a new image of that person wearing the selected garment without manual alignment. Shoppers can change dresses, delete their image, choose a size and check out. The preview illustrates appearance. A separate size guide uses actual garment measurements and ease.

## Architecture

Next.js server components read the catalog. Route handlers own authorization, pricing and job creation. MongoDB stores business records. Private object storage holds images. A separate GPU worker runs [FASHN VTON 1.5](https://huggingface.co/fashn-ai/fashn-vton-1.5) with category one-pieces. Keep inference outside Next.js request lifetimes. Verify model and dependency terms before commercial launch.

## MongoDB design

Use generated ObjectIds and UTC dates. The owner field comes from a verified session, never from a request body. Monetary values are integers in LKR minor units. The seed script creates the initial indexes. The following describes the target schema.

| Collection | Fields and relationships | Indexes |
| --- | --- | --- |
| products | sku, name, category, priceMinor, currency, active, sizes[], tile for demo. Add garmentKey, imageVersion and sizeChart[] with bust, waist, hip and length in cm | unique sku |
| inventory | sku references products, size, available, reserved, updatedAt | unique sku + size |
| carts | owner, items[] with sku, size and quantity, updatedAt | unique owner |
| orders | owner, requestId, immutable lines[] with sku, name, size, quantity and unitPriceMinor, delivery address, shippingMinor, totalMinor, currency, paymentRef, status, createdAt | unique owner + requestId, owner + createdAt descending |
| tryOns | owner, sku, imageVersion, inputKey, outputKey, consentAt, state, attempts, leaseUntil, createdAt, expiresAt, errorCode | owner + createdAt descending, TTL expiresAt |

Use an identity provider subject as owner. Add a state + leaseUntil queue index before launching workers. Validate enums, positive quantities, nonnegative amounts and allowed sizes at the API and database boundaries. Never store payment card data or image bytes in these collections.

## Milestones and acceptance checks

1. **Catalog foundation** (starter). Run the seed twice in an empty development database. Expect four products, no duplicates and only active products visible. Replace the demo sprite with one clean full-garment image per SKU before inference.
2. **Automatic try-on**. First test the GPU worker on consented sample photos across sizes and poses. Compare face preservation, print, hem and processing time. Reject outputs with severe distortion. Measure cost per successful preview before choosing GPU capacity.
3. **Private uploads and results**. Require a signed session and explicit consent. POST /api/uploads issues a short-lived upload URL for an opaque owner-bound key. Decode and re-encode JPEG, PNG or WebP, cap input at 10 MB and 20 megapixels, strip metadata and reject invalid files. POST /api/try-ons accepts sku and uploadId, checks ownership and rate limits, then returns 202 and job ID. Claim queued jobs atomically with a lease. Transition running to succeeded or failed. Reclaim expired leases with at most two retries. GET /api/try-ons/[id] returns status and a short-lived signed result URL only to the owner. DELETE cancels the job and removes both objects. Prevent late workers from recreating deleted results. Proposed maximum retention is 24 hours. Enforce expiry on reads, use storage lifecycle cleanup independently from MongoDB TTL, and exclude images and signed URLs from logs. Test cross-account denial, timeout, deletion and expiry.
4. **Sizing and checkout**. Compare optional measurements to the SKU chart and flag uncertain fits. Recalculate cart prices on the server. In a MongoDB replica-set transaction, reserve stock conditionally and insert an idempotent pending order. Verify payment callbacks server-side, deduplicate events and release expired reservations. Test two buyers competing for the last unit and duplicate callbacks.
5. **Launch**. Add role-protected catalog and order management. Confirm shipping rules, returns, privacy notice, payment provider and inventory. Test on mobile, restore a backup and monitor failed jobs and payment reconciliation before opening public access.
