# Storefront for BWEZE

A Next.js online store on a BWEZE backend, through
[`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform), with
Stripe Checkout run by the backend.

- A seeded catalog with categories, search and product variants
- Cart, checkout, saved addresses, order history and a wishlist
- Stripe Checkout through the backend: your Stripe secret key stays there
- An order timeline: placed, paid, preparing, shipped, delivered
- Admin actions to mark orders shipped and delivered
- Email and password, Google and GitHub sign-in; row-level security on every table

## Start

```bash
npx bweze create --template e-commerce
```

The CLI creates a backend, downloads this template, writes `.env.local`,
creates the schema and demo catalog from `db/init.sql` and
installs dependencies. Then `npm run dev` and open http://localhost:3000.

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BWEZE_URL` and
   `NEXT_PUBLIC_BWEZE_ANON_KEY` from your backend's page in BWEZE Platform
   (https://platform.bweze.com).
2. Link the folder and create the schema:

   ```bash
   npx bweze link --project-id <your-project-id>
   npx bweze db query --unrestricted "$(cat db/init.sql)"
   ```

3. `npm install`, then `npm run dev`.

Sign-in links and OAuth come back to `/auth/callback`: add
`http://localhost:3000/auth/callback` (and your deployed URL) to the backend's
allowed redirect URLs, under Authentication settings.

## Stripe payments

1. Give the backend your Stripe test key, and let it set up the webhook:

   ```bash
   npx bweze payments stripe config set --environment test sk_test_...
   npx bweze payments stripe webhooks configure --environment test
   ```

2. Create a Stripe product and price for each product (and each variant you
   sell):

   ```bash
   npx bweze payments stripe products create --environment test --name "Linen sofa"
   npx bweze payments stripe prices create --environment test \
     --product prod_... --currency usd --unit-amount 129900
   ```

3. Put each `price_...` on its row:

   ```sql
   update public.products set stripe_price_id = 'price_...' where slug = 'linen-sofa';
   ```

Checkout runs in Stripe's `test` environment (`lib/store.ts`); change it to
`live` when you go live, with a live key and live prices.

When Stripe reports the payment, the backend marks the Checkout Session paid
and a trigger from `db/init.sql` confirms the order, takes the
items out of stock, closes the cart and adds the timeline events.

## Admins

Users with `is_project_admin` set in `auth.users` see the admin order
actions and can manage the catalog.

## Notes

- The demo catalog uses photos from images.unsplash.com through `image_url`;
  replace them with your own, uploaded to the backend's storage.
- Orders are written by the `place_order` database function in one
  transaction.
