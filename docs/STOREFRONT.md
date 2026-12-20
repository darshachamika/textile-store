# Luma storefront strategy

## Decision

Launch with dresses and solve the hard decision first. A shopper should be able to see the garment on a model, check the measurements for their size, and eventually preview it on their own photo. Extend the catalog after inventory, fulfillment and exchanges are reliable.

## Public shopping journey benchmark

Reviewed Thilakawardhana on 20 December 2026. Findings use publicly available pages and indexed copies. Some category and exchange pages were older snapshots. Logged-in behavior, live stock, paid checkout, warehouse software, internal analytics and admin systems were not verified.

| Stage | Evidence from Thilakawardhana | Luma decision |
|---|---|---|
| Discovery | [Storefront](https://thilakawardhana.com/) groups women's, men's, kids and beauty merchandise, highlights arrivals and brands, and advertises local express delivery. | Lead with one shoppable seasonal campaign. Add work, occasion and casual edits as assortment grows. Avoid empty department menus. |
| Finding products | [Women's collection](https://thilakawardhana.com/collections/womens-wear) exposes sorting. Search surfaces popular items with quick view and wishlist actions. | Put search, wishlist and bag within one tap. Keep filter state when closing details. Add price ranges, fabric, length and in-stock variants as inventory grows. |
| Evaluation | Product previews show materials, rupee prices and instalment examples. The [FAQ](https://thilakawardhana.com/pages/faqs) directs shoppers to product size charts. | Show full price first, then garment-specific measurements, model height, worn size and stretch. Show instalments only after merchant approval. Offer AI preview and measurement guidance independently. |
| Checkout | The FAQ describes entering contact and delivery information and choosing cash or card. | Start with guest checkout. Validate Sri Lankan phone and address data, show costs before collecting payment and preserve the bag on failure. Add opt-in accounts for returning buyers. |
| Delivery | The [shipping policy](https://thilakawardhana.com/pages/shipping-policy) mentions dispatch tracking and typically 2–3 working days. The FAQ mentions 2–4. | Use one postcode-based quote containing fee, cutoff, service and date range. Recheck at checkout and save a snapshot on the order. Show actual courier events. |
| Support | [Exchange instructions](https://thilakawardhana.com/pages/returns-exchanges) describe contacting support and returning by mail or outlet. | Offer an order-linked size swap with eligibility dates, replacement availability, pickup cost and status. Confirm terms before publishing. |

## New interface

The private preview uses warm coastal photography, a serif campaign headline, a restrained navigation bar, four product columns on desktop and two on phones. Product details open over the collection. The bag and wishlist use browser storage. The demo contains sample data, no live stock or payment claims and no photo collection.

## Delivery sequence and release gates

| Priority | Customer and staff workflow | Acceptance check |
|---|---|---|
| Preview | Search names and colours, filter size, sort price, save looks, select size, edit quantities, review demo subtotal. | Reload retains saved products and bag. Removing the final unit empties the bag. |
| 1. Product truth | Admin imports SKU variants, model and flat-lay images, measurements and stock. Add stable product URLs, low-stock alerts and audited role permissions. | Sold-out variants cannot be ordered. A shopper returning from details keeps their search. |
| 2. Private fitting room | Use the [GPU job design](PLAN.md) to generate a person-specific image. Compare two shortlisted dresses with consent, reuse the photo only during the session and offer immediate deletion. | Validate garment details across body shapes and lighting. Test access isolation, deletion during processing, timeout recovery and per-preview cost. No manual alignment. |
| 3. Commerce | Guest checkout, local delivery quotes, cash on delivery where eligible, verified card callbacks, staff pick list and tracking. | A retry cannot double-charge or oversell. Reconcile orders, payments and inventory daily. |
| 4. Retention | Secure order lookup, self-service exchanges, size restock alerts, Sinhala and Tamil translations reviewed by native speakers. | Cross-account lookups fail. Reserve exchange stock before promising it. Test mobile text wrapping and keyboard navigation. |

## Additions to the MongoDB plan

Add wishlists keyed by owner, deliveryQuotes with expiry and zone, shipments keyed by order and carrier reference, exchanges with original order line and replacement SKU, and a staff audit log. Revalidate prices on the server. Store policy version and promised delivery window per order. Keep customer photos out of analytics.

Measure searches with zero results, product-to-bag conversion, successful previews per consented attempt, preview latency, checkout completion and size exchanges by SKU. Compare similar traffic cohorts before attributing conversion changes to try-on.
