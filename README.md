# LUMA | Sri Lankan department store

Next.js App Router and MongoDB development store. The sample catalog has 22 products including nine dresses. The browser retains SKU-based wishlist and bag entries. Demo checkout uses server pricing. No card processor or real shipment is enabled.

## Run

Use Node 24. Install with npm ci. Copy .env.example to .env.local only if the local file does not already exist. Set MONGODB_URI and MONGODB_DB to a development database. Keep secrets out of Git. Run npm run seed to insert missing products and ensure indexes for SKU, stock, orders and session expiry. Existing sample records are preserved. Start npm run dev and open http://localhost:3000.

Without MongoDB the catalog uses built-in examples. Accounts, tickets and checkout require the server and database. Leave LUMA_PREVIEW unset for the full app. Run npm test and npm run build before release.

## Page map

- Discovery includes /shop, /new-arrivals, /dresses, /women, /men, /kids, /accessories, /beauty and /search.
- Each SKU gets /products/[sku]. Saved styles and checkout use /wishlist, /cart, /checkout and /order-confirmation.
- Use /register, /login, /account and /account/addresses for account access and one default address. The wishlist and cart are local to this browser and shared on the device.
- /orders and /tracking show demo orders for the current session or account. Guest orders stay with the guest session. Signing in switches to account history.
- Help pages include /about, /contact, /faq, /size-guide, /shipping, /returns, /privacy and /terms.
- Staff use /admin, /admin/inventory, /admin/orders and /admin/support. Register your own test account and copy its Account ID from /account. Set LUMA_ADMIN_ID in .env.local to that ID and restart Next.js. Leave unset to deny all staff access. Never assign access based on an unverified email.

## Test flow

1. Use a new development database. Check the size filter, save a dress, select a size and add two units. Reload to verify browser storage.
2. Register with fictional details. Submit a demo checkout and compare totals with the bag and delivery quote. Address and phone inputs in checkout are for validation only.
3. Verify another account cannot see the order. As staff, update a quantity to zero, reload its product page and check the disabled size. Unconfigured sizes default to available in this demo. Stock is checked but never reserved or deducted.
4. Advance a demo order through packing, dispatch and delivery. As the buyer request a different size on /orders. Review the ticket in /admin/support. Closing a request does not ship inventory.
5. At /try-on select an adult dress, choose a non-sensitive photo and confirm sharing. The server validates and re-encodes the photo before sending it to the public FASHN VTON 1.5 Hugging Face Space. No API key is required. Shared GPU quotas apply. Use a private endpoint and establish retention controls before any commercial rollout. Hosting needs a Node runtime with public image assets and support for long requests. This route does not persist images or guarantee provider deletion.
6. Before production complete verification, recovery, abuse controls, stock reservations, payment reconciliation, carrier connections, retention policies, localization and operational testing. Do not use real customer records in this demo.

[System design](docs/PLAN.md) · [Competitive review](docs/STOREFRONT.md) · [Phase plans](docs/phases)

## Hugging Face quota

The public FASHN Space limits anonymous ZeroGPU runs. A valid image can still fail after upload. For local development, sign in at https://huggingface.co/settings/tokens and create a read token. Set HF_TOKEN in .env.local, then restart npm run dev. Keep it server-only and out of commits, screenshots and chat. Never use a NEXT_PUBLIC_ prefix. The server uses the account quota for all previews. If that quota runs out, wait for the reset. Do not expose this demo publicly with a personal token.
See [local Klein setup](docs/KLEIN.md) for the optional token-free model integration.
See [dress sizing](docs/SIZING.md) for profile privacy, staff chart setup, and recommendation rules.
