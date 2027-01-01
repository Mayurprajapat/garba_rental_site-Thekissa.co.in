# TheKissa.co Storefront

## Project Overview
The live app is a React and TypeScript storefront built with **Vite**, **Tailwind CSS 4**, **React Router**, and **Zustand**. Supabase provides shared products, orders, authentication, and admin data. Without Supabase, the app is in local-demo mode; changes are not shared across devices.

## Features Implemented
1. **Storefront** – Product browsing, filters, customer login/recovery, bag, UPI QR checkout, and order lookup.
2. **Admin** – Product/catalogue and website-content management, bookings, customer directory, delivery tracking, and reports.
3. **Payment verification** – UPI orders are submitted as pending; the store must verify the UTR and screenshot before confirming an order. This app does not automatically verify or capture payments.
4. **Delivery tracking** – Admin-created delivery links and live location; requires the Supabase setup below for cross-device persistence.

## Technology Stack
- **Build/dev server:** Vite
- **Styling:** Tailwind CSS 4
- **Routing:** React Router
- **State Management:** Zustand (lightweight global store)
- **3D:** Three.js with React Three Fiber and Drei
- **Cloud services:** Supabase (optional)

## Getting Started
```bash
# Install dependencies
npm install

# Start the local development server
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). Local mode is for development only; it stores data in that browser and does not provide production-ready shared admin/order data.

```bash
# Check source lint
npm run lint

# Create a production build
npm run build

# Serve the production build locally
npm run preview
```

## Project Structure Highlights
- `src/` – Application source, pages, components, data, and state.
- `public/` – Static assets served by Vite.
- `scripts/` – Deployment helper scripts.
- `supabase/` – Database migrations.

## Production setup and client handover

1. Create a Supabase project and configure the app's deploy environment with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are public client values; never put a Supabase `service_role` key in the frontend or Vite environment.
2. In Supabase Auth, create the store's admin account and assign that account the trusted `app_metadata.role = "admin"` claim as described in `supabase/SETUP_ONCE.sql`.
3. Run `supabase/SETUP_ONCE.sql`, then `supabase/migration_instagram_username.sql`, `supabase/migration_customer_orders_lookup.sql`, `supabase/migration_customer_otp_admin_rls.sql`, `supabase/migration_review_submission_hardening.sql`, `supabase/migration_customer_directory.sql`, `supabase/migration_private_tracking_and_proofs.sql`, `supabase/migration_admin_mfa_aal2.sql`, and finally `supabase/migration_admin_mfa_aal2_privileges.sql` in the SQL Editor. The Instagram migration adds the checkout username column, and the review hardening migration prevents public reviews from bypassing moderation. The order-lookup migration removes anonymous phone search and secures lookup behind a random order reference. The privacy migration rotates old delivery codes, so resend links for any active deliveries afterward. The MFA migration requires verified TOTP (AAL2) for admin data access, closes direct public delivery-table access, and makes payment-proof storage private; the final migration removes unneeded table privileges that bypass row-level policies.
4. After deployment and applying the MFA migration, the first trusted admin sign-in will show a QR code. Scan it with an authenticator app and verify the 6-digit code; later Admin sign-ins require a current authenticator code. Keep access to the authenticator device. If it is lost, the project owner must recover the account from Supabase Auth before Admin access can resume.
5. Configure Supabase email provider, the production Site URL and allowed redirect URLs for sign-in/recovery. Set up SMTP before relying on password reset emails.
6. In Admin → Website, confirm the store's merchant UPI ID and contact details before accepting orders. Make a controlled low-value end-to-end test order before handover and verify it appears in Admin with its UTR and screenshot. Do not mark the payment verified until the merchant independently confirms receipt.
7. Confirm the production domain, admin account, email delivery, private payment-proof viewing, order lookup, and delivery links with the client. Delivery details are returned only to someone holding the 32-character tracking code; do not share that code publicly. Never hand over an admin password in source control.

## Validation

```bash
npm run lint
npm run build
```

There is no automated test script currently. A passing build does not verify Supabase policies, payment settlement, email delivery, or real-device GPS permissions; these require the controlled deployment checks above.

Feel free to explore the codebase and extend the features as needed!