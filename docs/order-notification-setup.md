# Automatic order notifications

The order notification endpoint is `POST /api/order-notifications`. It accepts only authenticated Supabase Database Webhook requests for newly inserted orders. It sends an order-ID alert to the WhatsApp number currently saved in Admin → Website → Store, and sends the customer's pending-verification invoice as a PDF by WhatsApp and, when an email was provided, by email.

## 1. Prepare Supabase

Run `supabase/migration_order_notifications.sql` in the Supabase SQL Editor before enabling the webhook. This adds the optional customer email column and a private delivery table used to prevent duplicate sends.

In Supabase → Database → Webhooks, create an `INSERT` webhook for `public.bookings`:

- URL: `https://thekissa.co.in/api/order-notifications`
- Header: `x-order-webhook-secret` with the same long random value used for `ORDER_WEBHOOK_SECRET` in Vercel
- Method: `POST`

The handler ignores non-checkout booking rows. Keep this webhook secret private.

## 2. Create the delivery accounts

- **WhatsApp:** Set up Meta WhatsApp Cloud API and verify the business phone number. Create and get approval for two utility templates:
  - Admin template `thekissa_new_order`, with body placeholders `{{1}}` order ID, `{{2}}` customer name, and `{{3}}` order total.
  - Customer template `thekissa_order_invoice`, with a **document header** and body placeholder `{{1}}` order ID. The body should state that payment verification is pending.
- **Email:** Verify a sending domain with Resend. The customer email stays optional; when omitted, the PDF is sent by WhatsApp only.

Template names can be changed through the environment variables below.

## 3. Add Vercel environment variables

Add these to the Production environment in Vercel, then redeploy:

| Variable | Value |
| --- | --- |
| `ORDER_WEBHOOK_SECRET` | Long random secret; must match the Supabase webhook header |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server-side service-role key; never use a `VITE_` prefix |
| `META_WA_ACCESS_TOKEN` | Meta WhatsApp Cloud API access token |
| `META_WA_PHONE_NUMBER_ID` | Meta Cloud API phone-number ID |
| `META_WA_API_VERSION` | An active Graph API version, e.g. `v22.0` |
| `META_WA_ADMIN_TEMPLATE` | Approved admin template name |
| `META_WA_CUSTOMER_INVOICE_TEMPLATE` | Approved customer document-template name |
| `META_WA_TEMPLATE_LANGUAGE` | Approved template language code, e.g. `en` |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | Verified sender, e.g. `orders@thekissa.co.in` |

The endpoint uses the existing `VITE_SUPABASE_URL` as the Supabase URL. It never uses the browser's anonymous key for privileged operations.

## 4. Verify delivery

Place a low-value test order using an email address you control. Confirm that:

1. The admin WhatsApp alert includes the order ID.
2. WhatsApp and email invoices state that payment verification is pending.
3. The order remains `new` / `unverified` until the admin confirms payment.
4. Replaying the same webhook does not send an already successful channel twice.

Check Vercel Function logs and `order_notification_deliveries` for any failed channel. Do not mark an order paid based on the notification.
