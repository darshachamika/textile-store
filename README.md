# LUMA | Sri Lankan department store

Next.js App Router, MongoDB and a 49-item catalog. All 46 clothing styles support virtual try-on using adult photographs. The site uses local fonts and includes a skippable three-second introduction and the LUMA10 merchandise offer.

## Start

Use Node.js 24. Run npm ci. Copy .env.example to .env.local only when no local configuration exists. Set MONGODB_URI and MONGODB_DB. Use npm run seed for initial catalog records and indexes. Start npm run dev at http://localhost:3000. Run npm test and npm run build before deployment.

[Launch checklist and checkout controls](docs/LAUNCH.md) · [Sizing](docs/SIZING.md) · [Local model](docs/KLEIN.md)

## Page map

- Discovery includes /shop, /new-arrivals, /dresses, /women, /men, /kids, /girls, /sarees, /accessories, /beauty and /search.
- Each SKU gets /products/[sku]. Saved styles and checkout use /wishlist, /cart, /checkout and /order-confirmation.
- Use /register, /login, /account and /account/addresses for account access and one default address. The wishlist and cart are local to this browser and shared on the device.
- /orders and /tracking show demo orders for the current session or account. Guest orders stay with the guest session. Signing in switches to account history.
- Help pages include /about, /contact, /faq, /size-guide, /shipping, /returns, /privacy and /terms.
- Staff use /admin, /admin/inventory, /admin/orders and /admin/support. Register your own test account and copy its Account ID from /account. Set LUMA_ADMIN_ID in .env.local to that ID and restart Next.js. Leave unset to deny all staff access. Never assign access based on an unverified email.

## Hugging Face quota

The public FASHN Space limits anonymous ZeroGPU runs. A valid image can still fail after upload. For local development, sign in at https://huggingface.co/settings/tokens and create a read token. Set HF_TOKEN in .env.local, then restart npm run dev. Keep it server-only and out of commits, screenshots and chat. Never use a NEXT_PUBLIC_ prefix. The server uses the account quota for all previews. If that quota runs out, wait for the reset. Do not expose this demo publicly with a personal token.
See [local Klein setup](docs/KLEIN.md) for the optional token-free model integration.
See [dress sizing](docs/SIZING.md) for profile privacy, staff chart setup, and recommendation rules.
