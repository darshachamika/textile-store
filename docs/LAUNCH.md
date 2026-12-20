# Store launch checklist

Use the full Next.js Node server with HTTPS. Keep LUMA_PREVIEW unset. The static snapshot cannot process authentication, stock, checkout or try-on.

## Configuration

1. Use a separate MongoDB Atlas replica set database for production. Set MONGODB_URI and MONGODB_DB on the server. Run npm ci and npm run seed against the intended database to create indexes and missing starter SKUs. Never commit credentials.
2. Register a staff account in a trusted environment. Set LUMA_ADMIN_ID to its account ID and restart. Verify permissions and session expiry before inviting shoppers. Registration and password sign-in use MongoDB. Email verification, recovery and second factors are not provided.
3. In /admin/inventory verify actual names, prices and each size count. Publish verified dress measurements to enable fit recommendations. The catalog illustrations, product names and initial LKR prices are proposals. Match them to real products before sales. Unstocked variants cannot be purchased when ordering is enabled.
4. Review the Colombo and other district shipping rates in lib/quote.mjs and app/service.js. Confirm return, contact and privacy policies. Set LUMA_OFFERS=off to disable the default LUMA10 merchandise offer. It is reusable, does not stack, and excludes shipping.
5. Keep LUMA_COD disabled until ready. Set LUMA_COD=enabled and restart to accept cash-on-delivery purchases. Each order requires explicit submission and a valid price and stock check. MongoDB transactions update stock and insert orders together. Previous demo orders stay outside the live order list. Reconcile collection of cash and shipments manually. PayHere is not connected.
6. Test guest and account checkout on a staging database. Verify the stock count, delivery destination, status changes, guest session expiry and retry behavior. No live purchase is needed to run npm test.
7. Keep the public Hugging Face integration private until the provider and data handling have been approved for commercial use. Configure access controls, spending limits and rate limiting before exposing generation publicly. Never use a personal token on a public endpoint. The fitting room uses adult photos only, including when previewing kidswear. Do not use it to infer a child's size.

## Rollback

Disable LUMA_COD and restart to pause new orders. Preserve order and inventory history when reverting application code.
