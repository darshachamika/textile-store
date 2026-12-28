<div align="center">

<img src="docs/readme-mark.svg" width="112" alt="LUMA icon" />

# LUMA

### How will it look? Which size should I choose?

A Sri Lankan fashion storefront that lets shoppers preview an outfit on their own photo and check a size recommendation before checkout.

<img alt="Next.js" src="https://img.shields.io/badge/Next.js-9333ea?style=for-the-badge&amp;logo=nextdotjs&amp;logoColor=white" />
<img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-24334B?style=for-the-badge&amp;logo=mongodb&amp;logoColor=white" />
<img alt="FASHN" src="https://img.shields.io/badge/FASHN-3949AB?style=for-the-badge&amp;logo=fashn&amp;logoColor=white" />
<img alt="Azure" src="https://img.shields.io/badge/Azure-6D28D9?style=for-the-badge&amp;logo=microsoftazure&amp;logoColor=white" />

[Visit site](https://lumastore.tech/) · [Walkthrough](#walkthrough) · [Architecture](#architecture) · [Run locally](#run-locally) · [Report an issue](https://github.com/darshachamika/textile-store/issues)

</div>

---

## Walkthrough

### One dress, two different questions

A generated image can show the colour and silhouette of a dress. Choosing a size requires different evidence, so LUMA handles the two questions separately.

1. Choose a supported garment and use an adult photo for a visual preview.
2. Compare a sizing profile with the garment’s size chart. The preview cannot establish fit.
3. Save the style or add it to the cart and follow a demo order.

## Architecture

```mermaid
flowchart TD
    A["Product page"] --> B["Try-on request"]
    A["Product page"] --> C["Size recommendation"]
    B["Try-on request"] --> D["FASHN or local Klein"]
    E["Size profile"] --> C["Size recommendation"]
    F["Garment chart"] --> C["Size recommendation"]
    A["Product page"] --> G["Cart and checkout"]
    G["Cart and checkout"] --> H["Order record"]
```

The try-on provider generates an image. The sizing rules use profile measurements and chart data.

## Run locally

Next.js App Router, MongoDB and a 109-item catalog. All 106 clothing styles support virtual try-on using adult photographs. The site uses local fonts and includes a skippable three-second introduction and the LUMA10 merchandise offer.

### Start the store

Use Node.js 24 and a development MongoDB database. Run `npm ci`. Copy `.env.example` to `.env.local` only if you have no local configuration. Set `MONGODB_URI` and `MONGODB_DB`, then run the following for a new catalogue.

```sh
npm run seed
npm run dev
```

Open [localhost:3000](http://localhost:3000). Before deployment, run `npm run lint` and `npm run build`.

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
