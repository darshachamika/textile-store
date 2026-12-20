# Phase 09 — Production readiness and rollout

Planned work · [Storefront strategy](../STOREFRONT.md)

Release only when the shopping flow, operational controls and privacy checks pass in staging.

## Implementation sequence

1. Separate development, staging and production credentials. Verify database indexes, backup restore, image cleanup, provider contracts and role assignments. Replace all sample products and policies.
2. Run mobile and desktop tests for search, wishlist, size selection, guest checkout, payment retries, tracking and exchanges. Review Sinhala and Tamil translations with native speakers. Check keyboard navigation and screen-reader names.
3. Start with staff orders and reconcile payment, stock and shipment records. Enable a small customer pilot. Gate try-on separately on image quality, confirmed deletion, processing time and cost. Record the release SHA and previous deploy before rollout.

## Acceptance tests

Require zero cross-account disclosures, duplicate charges or oversold units in release tests. Assign owners to payment exceptions, delayed shipments and failed deletions. Record evidence and sign-off for each gate.

## Rollback

Stop checkout on payment or inventory inconsistency. Disable uploads on privacy failures. Restore the last verified application build, preserve new order records and reconcile queued events before reopening.
