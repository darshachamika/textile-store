# Phase 08 — Delivery tracking and size exchanges

Planned work · [Storefront strategy](../STOREFRONT.md)

Let customers follow a parcel and request a replacement size from their order page.

## Implementation sequence

1. Create a shipment record for each parcel with order ID, carrier reference and event history. Show the promised delivery window captured at checkout. Protect tracking with account ownership or a time-limited guest link.
2. Map carrier events to packed, dispatched, in transit, delivered and exception states. Deduplicate carrier event IDs and prevent older events from reversing delivery. Route repeated delivery failures to support.
3. POST /api/exchanges validates order line, eligible quantity, delivery date and policy version. Show pickup fee and replacement stock. Reserve replacement stock with an expiry. Inspect the returned item before releasing the replacement.

## Acceptance tests

Replay an event, try another account’s tracking link, request two swaps for one item and simulate a sold-out replacement. Verify rejection releases the hold and the customer receives a clear next step.

## Rollback

Pause automatic exchange approvals and route pending cases to staff. Preserve tracking and existing reservations until reviewed.
