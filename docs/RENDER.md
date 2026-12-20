# LUMA on Render Free

Use this for testing with a dedicated Atlas test database and synthetic data.
The service sleeps after 15 idle minutes. The first request may take a minute.

1. In https://dashboard.render.com select New → Blueprint. Connect GitHub,
   select darshachamika/textile-store and branch main. Use render.yaml.
2. Confirm one Free Node web service in Singapore. Supply MONGODB_URI
   for a dedicated Atlas user with readWrite on the test database only,
   MONGODB_DB for that database name and HF_TOKEN for a fresh read token.
   Keep these values in Render. Do not commit credentials or import .env.local.
3. Deploy and open the service. Connect → Outbound shows the current shared
   regional CIDR ranges. Add each range separately to Atlas → Database &
   Network Access → IP Access List. Label them Render Singapore. Never add
   0.0.0.0/0 as a permanent rule. Atlas applies the list across the project.
4. Once the rules are active, remove the temporary unrestricted entry or
   let it expire. Keep any needed local IP rules. Recheck after expiry.
   Render can change its ranges, so follow provider notices.
5. Open the actual onrender.com URL. Check the home page for the absence of
   the offline banner, register a test user, sign out and sign in again.
   The health check uses a signed-out GET on /api/try-on. It verifies the
   Node process without generating images or requiring database access.
   A green health check alone does not verify MongoDB.
6. Keep the existing deployment and DNS unchanged until verified. Vercel
   cannot use Render's outbound ranges. When moving the domain, use the
   DNS targets shown by Render and update any PayHere callback origin.
   This configuration leaves payment and COD disabled.

Reference: https://render.com/docs/outbound-ip-addresses
