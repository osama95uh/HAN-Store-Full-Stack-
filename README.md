# H&N — Hook & Needles

Handmade crochet storefront with a full backend, admin panel, Supabase Postgres database, Supabase Storage product images, and Telegram order notifications.

## Stack

- **Next.js 16** (App Router, Cache Components)
- **Supabase Postgres** via **Prisma 6**
- **Supabase Storage** for product images (public bucket: `product-images`)
- **Custom admin auth** — scrypt password hashing + DB-backed sessions + httpOnly cookie
- **Telegram Bot API** — order summary text + product photos to a group/channel
- **Zod** validation, server-side price/stock calculation

## Features

### Storefront
- Products read from the database (cached with `use cache` + `cacheTag("products")`)
- Guest checkout only — no customer accounts
- Cash on Delivery, manual bKash, and manual Nagad (Transaction ID required)
- Delivery charge by area (Inside/Outside Dhaka), free-shipping threshold, flat discount
- Order number format: `HN-YYMMDD-XXXX`
- `/track` page — track by order number + phone
- Stock is decremented atomically at checkout; out-of-stock items are rejected

### Admin panel (`/admin`)
| Route | Purpose |
| --- | --- |
| `/admin` | Dashboard: today's orders, revenue, 7-day chart, low stock, recent orders |
| `/admin/orders` | Search/filter orders, open detail |
| `/admin/orders/[id]` | Update status, payment, admin note, resend Telegram, printable invoice |
| `/admin/products` | Product list, publish/hide, stock |
| `/admin/products/new` | Create product with image upload |
| `/admin/products/[id]` | Edit product, variants, gallery, stock |
| `/admin/customers` | Customer list with order history |
| `/admin/admins` | Owner-only: add admins, change role, disable, reset password |
| `/admin/settings` | Store info, delivery charges, payment numbers, Telegram chat ID + test |
| `/admin/account` | Own profile and password change |

**Roles**
- `OWNER` — everything, including deleting orders/products and managing admins
- `STAFF` — orders, products, customers, settings (no admin management, no destructive deletes)

Cancelling an order restores stock; un-cancelling deducts it again after checking availability.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your values
npm run db:push              # create/sync tables
npm run db:seed              # products, settings, first owner (optional)
npm run dev
```

Open:
- Storefront — http://localhost:3000
- Admin — http://localhost:3000/admin

> Use `npm run db:push` for schema changes. `prisma migrate dev` is not used for this project because it needs a shadow database, which the Supabase pooler does not allow.

> Prisma needs `pgbouncer=true` on the transaction pooler URL. Keep `connection_limit=1` unless your Supabase plan raises the pool size. If the transaction pooler is unreachable from your network, switch `DATABASE_URL` to the session pooler (`:5432`) and keep the connection limit at `2` or lower.

### Seeded owner account

`npm run db:seed` creates the owner from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults in `.env.local`). Change the password after first login — Admin → My Account.

If no admin exists, `/admin/setup` lets you create the first owner in the browser.

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Supabase **transaction** pooler, port `6543`, with `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | yes | Supabase **session** pooler, port `5432` (used by `db push` / seed) |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | Public key (storefront only needs URL) |
| `SUPABASE_SECRET_KEY` | yes | Server-only; used for Storage uploads. Never expose |
| `SUPABASE_STORAGE_BUCKET` | no | Defaults to `product-images` |
| `TELEGRAM_BOT_TOKEN` | yes for notifications | From @BotFather |
| `TELEGRAM_CHAT_ID` | no | Fallback if not set in Admin → Settings |
| `NEXT_PUBLIC_SITE_URL` | yes | Used in Telegram links and origin checks |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | seed only | First owner account |

`AUTH_SECRET` is kept for future signing needs; admin sessions currently use random DB-backed tokens.

## Telegram setup

1. Create a bot with **@BotFather** and copy the token into `TELEGRAM_BOT_TOKEN`.
2. Add the bot to your **group** (or channel as admin) and send it any message.
3. Get the chat ID:
   - Group: usually a negative ID like `-1001234567890`.
   - Easiest: open `https://api.telegram.org/bot<TOKEN>/getUpdates` after sending a message to the group and read `chat.id`.
4. In **Admin → Settings → Telegram**, paste the Chat ID, click **Save settings**, then **Send test message**.

On each new order the bot sends:
- Order number, customer name/phone/email/address, delivery area
- Each item with size, color, quantity, line total
- Subtotal, discount, delivery, total
- Payment method and TrxID (if bKash/Nagad)
- Product photos (public Supabase Storage URLs)
- A direct link to the admin order page

Telegram failures never block checkout. The error is stored on the order and can be retried from the order page (`Resend Telegram`).

## Database & security

- Prisma connects as the Postgres `postgres` role, so table access does **not** go through the Supabase Data API.
- RLS is enabled and `anon` / `authenticated` grants are revoked — the publishable key cannot read store tables.
- The secret key is only used server-side for Storage uploads.
- All totals, stock, and delivery charges are recomputed on the server. The client only sends `productId`, `size`, `color`, `quantity`.
- Public order tracking requires **both** order number and phone.
- `/api/orders` is rate-limited per IP and per phone.
- Admin login is rate-limited per IP; sessions expire after 7 days.

## Deployment notes

1. Set every variable from `.env.example` in your hosting provider (Vercel/Render/etc.).
2. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
3. Run `npm run db:push` once against the production database (or from CI).
4. Keep the Supabase Storage bucket public so Telegram can fetch product photos.
5. `serverExternalPackages` already includes `@prisma/client`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` / `npm start` | Production build/start |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync Prisma schema to Postgres |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:seed` | Seed products, settings, owner, RLS setup |
| `npm run db:studio` | Prisma Studio |
