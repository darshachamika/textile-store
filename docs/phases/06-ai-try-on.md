# Phase 06 — Automatic AI dress try-on

Planned work · [Storefront strategy](../STOREFRONT.md)

Generate a preview from a shopper photo and a selected dress without dragging or resizing. Provide separate measurement guidance.

## Implementation sequence

1. Benchmark FASHN VTON with one-pieces and consented test images. Verify commercial terms for the complete pipeline, GPU budget and data handling before enabling uploads.
2. POST /api/uploads issues a private upload grant. Validate the decoded image, strip metadata and bind the key to the session. POST /api/try-ons accepts the upload ID and SKU. Return a job ID and HTTP 202.
3. Use the lease and retry rules in [the system plan](../PLAN.md). Show pending, running, result and retry views. Deliver a short-lived result URL only to the owner. DELETE cancels processing and removes source and result. Expire access after 24 hours at most, including during retries.

## Acceptance tests

Test garment fidelity across lighting and body shapes. Reject invalid uploads, deny another session access and delete during processing. Verify a late worker cannot publish a deleted result. Track latency and cost without logging images.

## Rollback

Disable uploads and stop new jobs. Drain deletion requests and keep normal model photos and size charts available.
