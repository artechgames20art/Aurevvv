# AUREV Fashion

A fullstack fashion storefront built with Next.js App Router, PostgreSQL, Drizzle ORM, and a custom black-and-gold design.

## Included

- Responsive reference-inspired hero with a floating, gently rotating product image, animated orbit, and working featured-product controls. The artwork is a 2D product cutout; it is not a true 360-degree 3D scan.
- Database-backed catalog, category/season edits, search, persistent saved pieces and bag, variant-specific images, sizes, quantity selection, and dedicated product pages.
- Server-validated, idempotent purchase requests stored in PostgreSQL. No prices, totals, or payment charges are displayed.
- Cash on Delivery and advance-payment preferences. Advance payment requires personal confirmation; no card or bank details are collected.
- Unlisted receipts with print/save-as-PDF, copy, and WhatsApp sharing.
- Database-backed newsletter signup.
- Reduced-motion, keyboard-accessible native dialogs, responsive layouts, help pages, and error/empty states.

## Catalog source

No product PDF was supplied. The four current pieces and imagery are a curated **sample catalog**, not extracted inventory. Seed data lives in `src/lib/catalog.ts`; live products are stored in `products`. Existing database rows are not overwritten by the seed. Replace the sample records and images with approved inventory when available. There is no PDF upload/import interface in this version.

The reusable website-generation brief is available at `/aurev-website-prompt.txt`. It specifies ignoring the first and last pages of every future product PDF.

## Database

`DATABASE_URL` is read server-side by `src/db/index.ts`. Tables are defined in `src/db/schema.ts`.

The database is optional at boot: when `DATABASE_URL` is absent (for example, a fresh hosting deployment), the storefront still renders the full curated catalog, search, bag, and product pages from `src/lib/catalog.ts`. Ordering stays fully functional in this stateless mode: purchase requests are validated against the catalog, a receipt is generated on the spot, the browser keeps a private copy for the receipt page, and the WhatsApp hand-off to `+92 370 6949224` works exactly as with a database. Newsletter signups answer with a clear message instead of crashing. Add a PostgreSQL connection string to re-enable server-side persistence, then apply the tables with `npx drizzle-kit push`.

Once the platform environment is bootstrapped, apply tables with `npx drizzle-kit push`. The catalog is lazily seeded through Drizzle when first requested. Orders and subscribers require the tables to be present.

## WhatsApp behavior

The destination is `+92 370 6949224`.

By default, confirming checkout saves the request and prepares a WhatsApp click-to-chat message in a new tab. **The customer must tap Send in WhatsApp.** A website cannot silently send a WhatsApp message from a customer's account. If popups are blocked, the receipt page provides a Send receipt button.

Automatic owner notifications can be enabled with a properly configured WhatsApp Business Cloud API sender, an opted-in recipient, and an approved utility template. Keep credentials server-side:

- `WHATSAPP_ACCESS_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `WHATSAPP_RECEIPT_TEMPLATE`
- `WHATSAPP_TEMPLATE_LANGUAGE` (default `en_US`)
- `WHATSAPP_API_VERSION` (default `v23.0`, configurable)

The approved template must have eight positional BODY text parameters in this exact order:

1. Request number
2. Customer name
3. Phone number
4. Complete delivery address
5. Item names, quantities, sizes, and colors
6. Payment preference and unpaid status
7. Customer email (or Not provided)
8. Customer notes (or No additional notes)

Example approved template wording: “New AUREV purchase request {{1}}. Customer: {{2}}. Phone: {{3}}. Delivery: {{4}}. Pieces: {{5}}. Payment: {{6}}. Email: {{7}}. Note: {{8}}.” Create and approve this template through Meta, then set its name in the environment.

API acceptance is recorded as `queued`, not delivered. Actual delivery requires webhook tracking, which is not implemented here. Missing credentials or API failures fall back to manual sharing; saved orders remain intact. No payment has been taken when a receipt is generated.

## Privacy and operations

Receipt UUIDs are unlisted capability links and pages are marked noindex. Keep receipt links private. The request key provides retry idempotency. APIs validate product options server-side and apply a basic per-process rate limit. Production deployments should use a shared rate-limit store and add the operator authentication, order-management, customer verification, and retention policies appropriate to the business. Subscriber removal is currently handled by contacting the brand; no marketing email provider is configured.

## Validation

Run from the root:

1. `npx next typegen`
2. `npm exec tsc -- --noEmit --pretty false`
3. `npm run build`
4. Use the platform `build_and_start` validation tool to start the production preview and verify `/api/health`.
