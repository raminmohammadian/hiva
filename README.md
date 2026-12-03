# HIVA — Website & Studio Panel

HIVA is a Persian, RTL clothing-brand platform: a public storefront (catalogue, collections,
cart, checkout, wholesale and manufacturing enquiries) and a studio panel for content, media,
appearance, commerce, inventory planning and reports.

The visual identity, RTL layout, typography and page structure are intentional and should be
preserved. This repository is the technical foundation for a brand that will grow into retail,
wholesale, manufacturing services and workshop management.

---

## 1. Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 App Router + React 19 + TypeScript |
| Styling | Tailwind CSS v4 with a custom design-token layer |
| Database | **PostgreSQL 17** via Prisma 6 |
| Auth | Signed JWT session cookie (`jose`), bcrypt password hashes |
| Media | `sharp` processing; pluggable storage driver (local by default) |
| Tests | Node's built-in test runner through `tsx`, against PostgreSQL |

Admin and public mutations use Server Actions. No separate API server is required.

---

## 2. Local setup

### 2.1 Requirements

- Node.js 22 LTS and npm 10+
- PostgreSQL 14+ (17 recommended)
- On Windows: Git Bash is assumed for the commands below

### 2.2 PostgreSQL

Any standard PostgreSQL installation works (installer, package manager, container or a managed
service). For this machine a portable official EDB build is used, with the cluster outside the
repository:

```bash
# Windows portable build (no administrator rights required)
# binaries:  F:/Hiva/tools/pgsql
# data dir:  F:/Hiva/pgdata
F:/Hiva/tools/pgsql/bin/pg_ctl -D "F:/Hiva/pgdata" -l "F:/Hiva/pgdata/server.log" start
F:/Hiva/tools/pgsql/bin/pg_ctl -D "F:/Hiva/pgdata" stop
```

Create a dedicated role and database (do not run the application as the PostgreSQL superuser):

```sql
CREATE ROLE hiva LOGIN PASSWORD '<strong-password>';
CREATE DATABASE hiva_dev OWNER hiva ENCODING 'UTF8';
ALTER DATABASE hiva_dev SET timezone TO 'UTC';
```

Authentication is `scram-sha-256` over `127.0.0.1`. The shadow database used by
`prisma migrate dev` requires `CREATEDB`; production users do **not** need it.

### 2.3 Environment

```bash
cp .env.example .env
```

Fill in:

- `DATABASE_URL` — `postgresql://hiva:<password>@127.0.0.1:5432/hiva_dev?schema=public`
- `AUTH_SECRET` — at least 32 random characters
  (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — first administrator bootstrap

`.env` and `.env.test` are git-ignored. Never commit secrets.

### 2.4 Install, migrate, seed, run

```bash
npm install
npm run db:migrate     # prisma migrate deploy — applies prisma/migrations
npm run db:seed        # safe, non-destructive seed
npm run dev            # http://127.0.0.1:3000
```

Storefront: `http://127.0.0.1:3000` · Studio panel: `http://127.0.0.1:3000/admin`
(the panel redirects to `/admin/login`).

---

## 3. Database and migrations

- Schema: `prisma/schema.prisma` (PostgreSQL).
- Migration history: `prisma/migrations/20261203120000_init_postgres`.
- A completely fresh database is initialised with:

```bash
npx prisma migrate deploy
npx prisma generate
```

- Development migrations (creates a migration from schema changes):

```bash
npm run db:migrate:dev -- --name describe_change
```

- **Never** use `prisma db push` against a real environment; it bypasses history.
- Production migration deployment is `npx prisma migrate deploy` only.
- Recreating the schema from scratch: create an empty database, then `migrate deploy`.

### 3.1 SQLite → PostgreSQL history

The project previously used SQLite (`prisma/dev.db`, kept untouched as a backup). The original
SQLite database is archived at
`F:/Hiva/backups/hiva-20261203-112601/dev.db.sqlite-backup` together with the full project
snapshot. Data was imported with `scripts/import-sqlite.mjs`, preserving primary keys and
relations; record counts and stock/ledger totals were verified. See the final migration report
for details.

The importer is one-off and idempotent (`upsert` by id). It refuses to convert any amount that is
not an exact multiple of 100, because the legacy unit was toman × 100.

---

## 4. Money policy (Iranian market)

**Canonical unit: integer toman.** One toman = 10 rial. There is no cents/rial field anywhere.

- Prisma fields are explicit: `priceToman`, `compareAtPriceToman`, `wholesalePriceToman`,
  `priceDeltaToman`, `subtotalToman`, `shippingToman`, `totalToman`, `unitPriceToman`,
  `lineTotalToman`.
- Product and order currency defaults to `IRT`; new products never default to USD.
- Money is never stored as a float, and fractions are rejected server-side
  (`src/lib/money.ts`, `src/lib/admin-utils.ts`).
- Admin price inputs accept Persian/Arabic digits and separators, and are parsed as integer
  toman without multiplying or dividing.
- `formatMoney()` in `src/lib/utils.ts` renders toman directly (no division by 100).
- Checkout recomputes every unit price, subtotal, shipping and total on the server from the
  database; nothing price-related is trusted from the browser or cart cookie.
- Existing SQLite values were toman × 100 and were divided by exactly 100 during import.

---

## 5. Seeding and demo data

`prisma/seed.ts` is **safe by default**:

- never deletes anything;
- creates demo records only when missing (stable slugs/ids, `upsert`);
- never overwrites edited content, stock, orders, users, settings or theme;
- creates the first administrator only when none exists, using `ADMIN_PASSWORD`; in production it
  refuses to create one without an explicit password, and it never prints a default one.

Demo reset is isolated and destructive:

```bash
ALLOW_DESTRUCTIVE_RESET=yes npm run db:reset-demo
```

It refuses to run with `NODE_ENV=production`, refuses non-local databases, requires typing
`RESET`, and is never part of deployment or `setup`.

Demo customers share the password `customer-demo-2026` and exist only in sample data. Replace or
delete demo accounts before production.

### Demo content warning

Sample addresses, phone numbers, emails, social links, production capacity, delivery promises and
fabric claims are **unverified demo values**. They are editable in the admin panel, and the
Settings and Homepage screens carry a visible warning. Replace them with verified business
information before publishing.

---

## 6. Orders, payments, inventory

- Fulfilment status: `PENDING → CONFIRMED → IN_PRODUCTION → SHIPPED → COMPLETED`, plus
  `CANCELLED` (before shipping) and `RETURNED` (after shipping). Transitions are validated in
  `src/lib/order-status.ts`.
- Payment status is independent: `UNPAID | PENDING | PAID | FAILED | REFUNDED |
  PARTIALLY_REFUNDED`. Changing one never changes the other.
- Checkout (`src/lib/checkout-core.ts`) runs in a single PostgreSQL transaction:
  revalidates product/variant/price, locks variant rows with `SELECT … FOR UPDATE` in a stable
  order, conditionally decrements stock, creates the order and items, and writes ledger rows.
  Any failure rolls back everything.
- Concurrent checkouts cannot oversell: the second buyer waits on the row lock and then fails
  with an insufficient-stock error. This is covered by a real PostgreSQL concurrency test.
- Every stock change goes through `src/lib/inventory.ts` and appends an `InventoryMovement`
  (`INITIAL_STOCK`, `MANUAL_INCREASE/DECREASE`, `ORDER_DEDUCTION`, `ORDER_RESTORATION`,
  `CUSTOMER_RETURN`, …) with before/after quantities, actor and optional order id.
- Cancellation/return restores stock **once**: `Order.stockRestoredAt` plus a compare-and-set on
  the previous status make repeated or concurrent transitions idempotent. Shipped/completed
  orders cannot be cancelled; only a deliberate return restores their stock.

---

## 7. Authentication and security

- bcrypt (cost 12) hashes; sessions are HS256 JWTs in `httpOnly`, `sameSite=lax` cookies,
  `secure` in production, 7-day expiry.
- Every admin server action calls `requireAdmin()` on the server; the panel layout is not the
  security boundary.
- Login is throttled per IP+email (6 attempts / 15 minutes, in-memory). For multi-instance
  deployments, move the limiter to a shared store (Redis/PostgreSQL).
- Uploads are validated by decoding the bytes with `sharp` (format allow-list, 8 MB limit,
  dimension and pixel caps), re-encoded to WebP, stored under a random UUID filename, and never
  trust the browser MIME type or filename.
- Administrative audit rows (`AuditLog`) record actor, action, entity, timestamp and before/after
  snapshots for price changes, stock adjustments, order/payment status, user access, content
  publishing and settings changes. Secrets, hashes and tokens are never logged.
- Public forms are validated with Zod; admin inputs are trimmed and length-limited.

---

## 8. Media storage

Local development writes to `public/media/uploads` through `src/lib/storage.ts`. Database URLs are
driver-independent (`/media/uploads/<uuid>.webp`), so existing images keep working.

For production, the application filesystem is often ephemeral:

- mount a persistent volume at `public/media/uploads`, **or**
- set `MEDIA_DRIVER=s3` and implement the S3-compatible driver in `src/lib/storage.ts`
  (upload object, return public/CDN URL).

Until a driver is implemented, `MEDIA_DRIVER` values other than `local` fail loudly instead of
silently losing files. Keep `public/media/uploads` out of version control.

---

## 9. Tests

Tests run against a **separate PostgreSQL database** (`hiva_test`). Create it once and apply
migrations:

```bash
# as a role with CREATEDB
createdb -h 127.0.0.1 -U hiva hiva_test
DATABASE_URL="postgresql://hiva:<password>@127.0.0.1:5432/hiva_test?schema=public" npx prisma migrate deploy
```

Create `.env.test` (git-ignored) containing the test `DATABASE_URL`, then:

```bash
npm test
```

Covered: successful checkout, insufficient stock, concurrent purchase of the last unit,
multi-line rollback, server-side pricing, cancellation restoring stock exactly once, concurrent
cancellation, invalid transitions, payment/fulfilment independence, toman parsing/formatting,
and safe repeated seeding. Concurrency tests require PostgreSQL and are not simulated.

Type and build checks:

```bash
npm run typecheck
npm run lint
npm run build
```

---

## 10. Production readiness (not deployed)

The app is provider-neutral: PostgreSQL can run on the same VPS, a separate server, or a managed
service. Only `DATABASE_URL` changes.

1. Create a database and a dedicated least-privilege user (no `SUPERUSER`, no `CREATEDB`).
2. Set environment variables: `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`,
   `ADMIN_EMAIL`/`ADMIN_PASSWORD` for the first seed only.
3. Install dependencies and generate the client: `npm ci && npx prisma generate`.
4. Apply migrations: `npx prisma migrate deploy` (never `migrate dev` or `db push`).
5. Seed once if the database is empty: `npm run db:seed` (safe and idempotent).
6. Build and start: `npm run build` then `npm start`.
7. Provide persistent media storage (see §8).
8. Put the app behind HTTPS; cookies become `secure` automatically in production.

### Connection limits

Managed providers often cap connections. Add `connection_limit=<n>` to `DATABASE_URL` (or use a
pooler such as PgBouncer). Prisma opens one pool per application process.

### Backup and restore

```bash
pg_dump --format=custom --file=hiva-$(date +%F).dump "$DATABASE_URL"
pg_restore --clean --if-exists --dbname="$DATABASE_URL" hiva-$(date +%F).dump
```

Back up media files separately. Test restores regularly.

---

## 11. Current limitations

- No online payment gateway; payment status is updated manually by the studio.
- No shipping integration, email delivery, workshop scheduling or finance ledger.
- Reports are read-only; no costing/margin analytics.
- Login throttling is per process (single-instance).
- S3 media driver is documented but not implemented.
- Demo content (addresses, claims, capacities) must be replaced with verified information.

---

## 12. زبان فارسی و چیدمان راست‌به‌چپ

کل فروشگاه و پنل مدیریت فارسی و RTL است. طراحی، رنگ‌ها، فاصله‌ها و ساختار بخش‌ها بدون تغییر
مانده‌اند؛ فقط جهت صفحه، تایپوگرافی و محتوا فارسی شده‌اند.

- `<html lang="fa" dir="rtl">` در ریشه، `dir="rtl" lang="fa"` روی `.site-root` و همچنین روی پوسته و
  صفحهٔ ورود پنل مدیریت؛ سایدبار پنل از سمت راست باز می‌شود.
- قلم پیش‌فرض: **Vazirmatn** برای تیترها و متن. حروف فارسی هرگز letter-spacing نمی‌گیرند؛
  لوگوتایپ لاتین HIVA همچنان فاصلهٔ حروف طراحی‌شدهٔ خود را دارد.
- همهٔ محتوای نمونه در `prisma/seed.ts` فارسی است: محصولات، دسته‌ها، مجموعه‌ها، بخش‌های صفحهٔ اصلی،
  بنرها، صفحات محتوایی، سفارش‌ها و درخواست‌ها.
- واحد پول **تومان** است و مبالغ با ارقام فارسی نمایش داده می‌شوند. در دیتابیس نیز مبلغ‌ها
  عدد صحیح تومان هستند (`priceToman`, `totalToman`, …).
- تاریخ‌ها با تقویم و ارقام فارسی (`fa-IR`) قالب‌بندی می‌شوند.
- صفحه‌ها از ویژگی‌های منطقی CSS (`text-start/end`، `ms/me`، `start/end`) استفاده می‌کنند تا RTL بدون
  بازنویسی استایل‌ها درست بماند.
