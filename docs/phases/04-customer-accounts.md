# Phase 04 — Customer accounts and guest sessions

Planned work · [Storefront strategy](../STOREFRONT.md)

Keep browsing and checkout available to guests. Offer sign-in to save addresses, wishlists and order history.

## Implementation sequence

1. Issue a server-managed guest session in a secure, HTTP-only cookie. On sign-in rotate the session and map the verified provider subject to a unique customer record.
2. Add /account, /account/addresses and /account/orders. GET and PATCH /api/me read the session owner. Allow-list profile fields and reject role or owner updates.
3. Merge guest and account wishlists by SKU. Merge bag lines by SKU and size, recheck stock, show conflicts and preserve the guest bag until the merge commits. Never attach guest orders using email alone.

## Acceptance tests

Sign in twice with a duplicate bag line and confirm quantities merge once. Confirm a second account cannot read the first account’s address or orders. Sign out and confirm cached account views clear.

## Rollback

Disable new sign-ins and keep guest checkout available. Revoke compromised sessions and retain order history separately from the profile.
