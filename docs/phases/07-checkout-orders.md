# Phase 07 — Checkout, payments and order management

Planned work · [Storefront strategy](../STOREFRONT.md)

Support guest purchases in LKR with transparent totals and one order per checkout attempt.

## Implementation sequence

1. Collect the delivery destination first. Return a server-priced quote with expiry, service, fee and date range. Recheck eligibility for cash on delivery. Require sandbox verification before enabling card payments.
2. POST /api/orders takes SKU, size and quantity lines, quote ID and a request ID. Recompute prices and reserve available units in a MongoDB transaction. Enforce unique owner and request ID and reject reuse with a changed payload.
3. Use a hosted payment page. Verify callback signatures, amount, currency and merchant order ID. Deduplicate provider events. Move paid or confirmed cash orders to packing. Release reservations once on expiry. Flag late payment after release for reconciliation.

## Acceptance tests

Race two buyers for one unit. Retry checkout and replay a callback. Confirm one reservation and one order. Decline a card, change a price and expire a quote. Show the updated total before retry.

## Rollback

Disable new payments while keeping callbacks and reconciliation running. Review unsettled transactions before reopening checkout.
