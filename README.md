# DIVUZ — Wear Your Story

A Next.js fashion storefront and admin starter for an India-based ecommerce business. It includes an animated responsive storefront, product filtering, wishlist state, cart drawer, OTP sign-in, PostgreSQL/Prisma data models, server-validated orders, Razorpay order creation and signature verification, COD orders, and admin order management.

> **Launch status:** This is deployable application source, not a live store yet. No domain, database, payment merchant account, SMS sender/template, inventory, tax/shipping rules or business policies were supplied. Do not accept real orders until the production checklist below is complete and tested.

## Requirements
- Node.js 20.9+
- PostgreSQL database (managed PostgreSQL recommended)
- MSG91 account with an approved OTP template and India DLT configuration
- Razorpay merchant account (test keys first; live keys after account approval)
- Vercel or another Node-compatible host; custom domain with HTTPS

## Local setup

```bash
cp .env.example .env
# Fill DATABASE_URL and AUTH_SECRET first
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000. Seed products are sample catalogue entries and must be replaced with your real inventory and product photography.

## Admin bootstrap

Set `SEED_ADMIN_PHONE` and `SEED_ADMIN_PASSWORD` in the environment before running `npm run db:seed`. The seed creates/promotes that phone number to ADMIN. Sign in at `/account` using that phone's OTP; `/admin` then checks the signed server session and admin role. Remove the bootstrap password from the environment after seeding. Never create admin accounts from a public signup flow.

## Payment and OTP configuration

- Set `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, and `MSG91_SENDER_ID` for OTP delivery. The implementation uses MSG91's OTP API. Confirm the current API settings, sender approval, DLT template and production traffic limits with MSG91.
- Set Razorpay test keys in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Verify test UPI/card/netbanking/wallet flows before switching to live keys. The server creates orders and verifies Razorpay signatures. Add and verify a Razorpay webhook in production for asynchronous payment reconciliation/refunds.
- COD is supported as an order method. COD confirmation, courier allocation, shipment tracking and return pickup require a shipping/operations provider integration.

## Main routes
- `/` customer storefront
- `/account` mobile OTP login
- `/checkout` delivery and payment checkout
- `/admin` protected order dashboard
- `POST /api/auth/send-otp`, `POST /api/auth/verify-otp`
- `POST /api/orders`
- `POST /api/payments/create`, `POST /api/payments/verify`
- `GET/PATCH /api/admin/orders`, `GET/POST/PATCH /api/admin/products`

## Production launch checklist
1. Create production PostgreSQL and configure backups, TLS and least-privilege credentials.
2. Set a cryptographically random `AUTH_SECRET` (48+ random bytes); store secrets only in the hosting provider's secret manager.
3. Configure MSG91 credentials, sender ID and approved DLT OTP template; test delivery and abuse limits.
4. Complete Razorpay merchant KYC and configure/test live payment methods. Never collect/store card numbers or UPI PINs in this app.
5. Add a verified Razorpay webhook endpoint, idempotency, refunds and reconciliation before accepting live payments.
6. Replace demo products/images/prices/stock with verified inventory. Configure product image storage/CDN (e.g. Cloudinary or S3) and admin upload UI.
7. Set real shipping charges, delivery coverage, tax/GST invoices, cancellation/refund/return rules, privacy policy, terms, contact details and grievance contact; have them reviewed for your business.
8. Add email/SMS order notifications, shipment tracking, customer order-history UI, customer address book and returns workflow.
9. Add stronger per-IP/per-phone rate limiting (Redis/Upstash), CAPTCHA/abuse controls, audit logs, monitoring, alerting and automated tests. Configure CSP after validating external assets.
10. Deploy to Vercel, set all environment variables, run Prisma migrations (`prisma migrate deploy` after creating migrations), attach your domain, enforce HTTPS and test end-to-end in a staging environment.

## Security notes
- Session cookie is HttpOnly, SameSite=Lax and Secure in production; sessions are signed with HS256.
- OTPs are short-lived, hashed at rest, one-time and limited to five verification attempts per record. Add distributed rate limiting before launch; per-record attempt limits alone do not prevent OTP request abuse.
- Prices are re-read server-side from PostgreSQL; client-submitted totals are not trusted.
- Admin endpoints require a server-verified ADMIN session.
- This source is a foundation, not a security certification. Arrange independent security review and production tests.
