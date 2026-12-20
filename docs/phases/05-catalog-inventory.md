# Phase 05 — Catalog and inventory administration

Planned work · [Storefront strategy](../STOREFRONT.md)

Give staff reliable control of product imagery, sizes and stock before enabling checkout.

## Implementation sequence

1. Require staff permissions from the verified session. Separate catalog editing from inventory adjustment. Record actor, time, reason and old and new values in an audit collection.
2. Build /admin/products and /admin/stock. Stage imports with a preview of invalid rows. Require unique SKU and size pairs, integer minor-unit prices, measurements in cm and an approved garment image for try-on eligibility.
3. Publish product pages at /products/[sku]. Read available and reserved units from inventory. Use a version check on each stock change and reject stale writes. Keep existing order snapshots intact when archiving products.

## Acceptance tests

Import the same batch twice and confirm stock is unchanged. Reject negative counts, duplicate variants and unauthorized edits. Simulate two staff edits and show a conflict for the stale one.

## Rollback

Pause imports and restore the previous product version. Correct inventory with audited adjustments instead of erasing history.
