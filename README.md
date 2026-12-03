# HIVA — Website & Studio Panel

The initial digital foundation for **HIVA**, a menswear house with its own manufacturing atelier.
This repository contains a working Next.js application: an art-directed public storefront, a real
catalogue/cart/checkout flow, manufacturing and wholesale enquiry intake, and a database-backed
administration panel for content, media, appearance and commerce.

---

## 1. Quick start

Requirements: **Node.js 20+**, npm.

```bash
npm install
npm run setup      # creates prisma/dev.db, generates the client, seeds demo content
npm run dev        # http://127.0.0.1:3000
```

Administration panel: **http://127.0.0.1:3000/admin**

| Account | Email | Password |
| --- | --- | --- |
| Administrator | `admin@hiva.studio` | `hiva-admin-2026` |
| Customer (demo) | `daniel@example.com` | `customer-demo-2026` |

Credentials come from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) at seed time. **Change the
administrator password before any shared or public deployment** by updating `.env` and re-seeding, or
by creating a new admin in *Team & access* and disabling the seed account.

### Other commands

```bash
npm run build      # production build
npm run start      # serve the production build
npm run db:push    # apply the Prisma schema
npm run db:seed    # reseed demo content (destructive: clears seeded tables)
npm run db:reset   # reset schema + reseed
npm run db:studio  # Prisma Studio
```

---

## 2. Stack and architectural decisions

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15 App Router + React 19 + TypeScript | Server Components keep content-driven pages fast; Server Actions handle admin and public mutations without a separate API layer. |
| Styling | Tailwind CSS v4 + a small custom CSS design system (`src/app/globals.css`) | Utilities for layout, custom CSS for editorial art direction (fluid display type, hairlines, reveal motion). |
| Database | **SQLite via Prisma** locally | No PostgreSQL/Docker was available on this machine, and the build had to run locally out of the box. The schema avoids SQLite-only features, so switching is a two-line change (see §8). |
| ORM | **Prisma** | Typed schema, migrations/`db push`, relational integrity and a readable data model for a small team. Drizzle would also be defensible; Prisma's schema file doubles as documentation here. |
| Auth | `jose` JWT in an httpOnly cookie + `bcryptjs` hashes | No external auth vendor; roles (`ADMIN` / `STAFF` / `CUSTOMER`) live in the database and are re-checked server-side on every request. |
| Icons | `lucide-react` | Consistent, lightweight, matches the restrained art direction. |
| Images | Generated campaign imagery in `public/media`, `next/image` optimisation, WebP uploads via `sharp` | No external image dependencies; AVIF/WebP responsive delivery. |

### Directory map

```
prisma/
  schema.prisma        data model (users, catalogue, CMS, banners, orders, inquiries)
  seed.ts              idempotent-from-empty demo content and imagery
public/media/          generated brand imagery (hero, editorial, product, workshop)
public/media/uploads/  admin-uploaded media library files
src/
  app/
    (site)/            public storefront (own layout: header, announcement, footer)
    admin/(panel)/     guarded admin panel (own layout: sidebar shell)
    admin/login/       unguarded studio sign-in
    globals.css        design system + admin styles
  components/
    site/              header, footer, hero, homepage sections, product & cart UI
    admin/             shell, UI primitives, media picker, product form
    ui/                shared form and submit primitives
  lib/                 db, auth, password, cart, media, catalog queries, theme, settings, validation, utils
  server/actions/      auth, cart, checkout, inquiries, admin-content, admin-commerce
```

**Separation of concerns:** pages compose components; data access lives in `src/lib/*`;
mutations live in `src/server/actions/*`; validation schemas in `src/lib/validation.ts`;
design tokens in `src/lib/theme.ts`. Homepage sections are a registry
(`src/components/site/section-renderer.tsx`) so adding a block type is one component + one DB row.

---

## 3. Public site

| Route | Purpose |
| --- | --- |
| `/` | Homepage composed from database-managed sections |
| `/about` | Brand, principles and atelier |
| `/collections` + `/collections/[slug]` | Editorial collection pages |
| `/shop` | Catalogue with search, category/collection/size/colour filters, stock filter, sorting |
| `/product/[slug]` | Gallery, variants, stock, add-to-cart, details, wholesale note, related pieces |
| `/manufacturing` | Capability, process and production enquiry form (`#enquiry`) |
| `/wholesale` | Trade terms, stocking proposition and application |
| `/contact` | General enquiry |
| `/cart`, `/checkout`, `/checkout/success/[id]` | Bag, order creation, confirmation |
| `/account`, `/account/login`, `/account/register`, `/account/orders/[id]` | Customer account and order history |
| `/pages/[slug]` | CMS pages (care guide, size guide, anything added in the panel) |

### Homepage art direction

The homepage is a single editorial composition driven by `HomeSection` rows:

1. **Hero** — full-bleed campaign imagery, oversized serif statement, hairline rule, two CTAs, value strip.
2. **Brand story** — asymmetric image/text split with an overlaid "2019" detail.
3. **Signature collection** — one large signature piece plus a numbered editorial grid (not a generic product grid).
4. **Craftsmanship** — construction details as a numbered list beside a macro image.
5. **Campaign strip** — full-width layering campaign with text over image.
6. **Editorial** — ink panel with pull quote and lifestyle image.
7. **Manufacturing** — capability list, capacity figures, workshop photography, production CTA.
8. **Shop entry** — quiet commercial entry at the end of the narrative.

Sections can be reordered, hidden, and have their copy, imagery, CTAs and layout options edited in
*Studio → Homepage*. The hero reads from the `HOMEPAGE_HERO` banner, so its image, focal point,
scale, overlay and scheduling are managed in *Banners*.

Motion is deliberately restrained: one hero reveal, scroll-triggered fade-ups, image cross-fades on
hover — all disabled under `prefers-reduced-motion`.

---

## 4. Administration panel

Access at `/admin` (redirects to `/admin/login`). Navigation is grouped by job: Storefront, Catalog,
Commerce, Production, System.

| Module | Status | Notes |
| --- | --- | --- |
| Dashboard | Implemented | Revenue, orders, customers, catalogue, low stock, latest orders and production pipeline. |
| Homepage sections | Implemented | Order, enable/disable, edit copy, images, CTAs, layout JSON. |
| Banners | Implemented | CRUD, locations, desktop/mobile images, focal point, scale, overlay, height, alignment, scheduling, active state. |
| Media library | Implemented | Upload (validated, converted to WebP), alt text, folders, usage count, guarded deletion. |
| Theme & appearance | Implemented | Palette, radius, spacing, container width, image ratio, draft/preview/publish. |
| Typography | Implemented | Heading/body/Persian families, sizes, weights, line height, tracking, live specimen. |
| Content pages | Implemented | CMS pages with hero image, status, SEO fields. |
| Products | Implemented | Create/edit/delete, gallery ordering, variant matrix, pricing (retail/wholesale/MOQ), SEO, status. |
| Categories & collections | Implemented | CRUD with imagery; categories drive catalogue type. |
| Inventory | Foundation | Variant-level stock editing, add/disable/delete variants. No movement ledger, purchase orders or workshop allocation yet. |
| Orders | Implemented | List, detail, fulfilment and payment status updates. No payment gateway. |
| Customers | Implemented | Accounts, order count, lifetime value, enable/disable. |
| Manufacturing requests | Implemented | Full brief, attachment preview, pipeline status, internal notes. |
| Wholesale enquiries | Implemented | Trade applications plus general contact messages. |
| Reports | Foundation | Read-only revenue by month, top pieces, pipeline and inventory value. No costing or margin analytics. |
| General settings | Implemented | Brand, contact routing, announcement, shipping rules, SEO defaults. |
| Team & access | Implemented foundation | Create staff/admin, role changes, disable accounts, self-protection. No fine-grained permissions. |

**Honest boundaries.** Modules marked *foundation* are real (they read/write the database) but
deliberately shallow. No feature pretends to be complete: there is no payment processing, no shipping
integration, no email sending, no workshop scheduling, no finance ledger, and wholesale remains an
enquiry pipeline rather than a priced trade portal.

### Draft → preview → publish

Theme changes are written to `SiteTheme.draft`. "Preview draft on site" sets an httpOnly cookie that
only affects signed-in administrators, showing a "Draft theme preview" bar on the storefront.
"Publish changes" copies the draft to `published`, which is what every visitor receives. Banners,
sections, products and CMS pages publish immediately because they are content, not design tokens.

---

## 5. Data model overview

- `User` — customers and studio team; `role` gates the panel.
- `Asset` — media library records (URL, dimensions, alt, folder).
- `Category` / `Collection` — product type and curated edits.
- `Product` — flexible attributes JSON, retail/wholesale pricing, status; `ProductImage`, `ProductVariant` (size, colour, SKU, stock, price delta).
- `Banner` — location, imagery, focal/scale/overlay, schedule, ordering.
- `HomeSection` — section type, copy, media, CTAs, JSON settings, order, visibility.
- `SiteTheme` — single `site` row holding `draft` and `published` JSON.
- `CmsPage` — editorial pages, SEO, status (the `__settings` row stores general settings).
- `Inquiry` — manufacturing / wholesale / contact submissions with pipeline status and attachment.
- `Order` / `OrderItem` — retail orders with totals in minor units, fulfilment and payment status.

All money is stored as **integer minor units** (cents) to avoid float drift. Prices are formatted at
the edge (`src/lib/utils.ts`).

---

## 6. Security

- Passwords hashed with bcrypt (cost 12); never returned by queries.
- Sessions are signed JWTs (`HS256`, `AUTH_SECRET`) in `httpOnly`, `sameSite=lax` cookies; `secure` in production.
- Admin layout re-verifies the session **and role** on every request; every mutating server action
  calls `requireAdmin()` independently (defence in depth).
- Account disable takes effect immediately because the user row is re-read per request.
- Zod validation on every public form; server-side sanitisation and length limits on admin input.
- Uploads: MIME allow-list, 8 MB limit, re-encoded through `sharp` (strips metadata), random filenames.
- Media deletion is refused while an asset is referenced.
- No secrets are imported into client components; `.env` is git-ignored, `.env.example` contains placeholders only.
- Admin and account routes are excluded from `robots.txt`; the admin layout sets `robots: noindex`.

**Before production:** rotate `AUTH_SECRET` and the seed admin password, serve over HTTPS, add rate
limiting to auth and enquiry endpoints, move media to object storage, and add email delivery.

---

## 7. Responsiveness, accessibility and performance

- Mobile-first layouts at 360 → 2560 px; the header collapses to a full-screen editorial drawer, admin
  navigation to a slide-over, tables to horizontally scrollable containers, grids to single columns.
- Fluid type scales via `clamp()`; hero uses separate mobile/desktop crops with configurable focal points.
- Touch targets ≥ 40 px for primary controls; forms use labelled inputs, `aria-invalid`-style error text and
  `role="alert"`.
- Semantic landmarks, skip-free logical heading order per page, keyboard-operable `<details>` accordions and
  filters, visible focus rings.
- `next/image` with AVIF/WebP, responsive `sizes`, lazy loading by default, priority only on the hero and
  first product cards.
- Reduced-motion support, no layout-shifting animations.
- Dynamic metadata per page (product/collection/CMS SEO fields), Open Graph tags, sitemap and robots routes.
- No horizontal overflow is introduced by decorative offsets (off-canvas details are absolute and clipped by padding).

---

## 8. Switching to PostgreSQL

The schema intentionally avoids provider-specific features. To move to PostgreSQL:

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL="postgresql://user:password@host:5432/hiva?schema=public"` in `.env`.
3. Run `npx prisma db push` (or create an initial migration with `prisma migrate dev`).
4. Reseed if you need demo content: `npm run db:seed`.

Because `attributes`, `settings` and theme JSON are stored as text, no data migration is required
beyond re-inserting rows; a PostgreSQL-native build could later promote them to `jsonb`.

---

## 9. Extending the build

- **New homepage block:** add a component under `src/components/site/sections/`, register its type in
  `section-renderer.tsx`, insert a `HomeSection` row (panel reordering already supports it).
- **New product attributes:** use `Product.attributes` (JSON) — no schema change needed. Category-specific
  specs can be read by the product page.
- **New admin module:** add a folder under `src/app/admin/(panel)/`, a link in `src/components/admin/shell.tsx`,
  queries in `src/lib`, and actions in `src/server/actions/`.
- **Email/notifications:** wire a provider in `src/server/actions/inquiries.ts` and `checkout.ts` (no
  provider is integrated today).
- **Payments:** implement in `checkout.ts` behind the existing order record; the confirmation UI already states
  payment is confirmed offline.

---

## 10. Verification performed

- `npx tsc --noEmit` — passes.
- `npm run build` — passes (see the build log in the repository root during review).
- Seeded database verified through Prisma (content, variants, orders, inquiries).
- Pages exercised with HTTP requests against the local production server during development.

**Not verified:** no automated test suite, no browser click-through of every form, no payment/email
integrations (not present), and no cross-device hardware matrix. Responsive behaviour was implemented
and reviewed in code, not captured as screenshots.

---

## 11. Image assets

All imagery in `public/media` was generated specifically for this project (campaign, editorial,
product, fabric and workshop photography). No third-party brand logos or trademarked products appear.
Images are referenced through the database and media library so any of them can be replaced in the
panel without touching code. Keep `public/media` in version control or move uploads to object storage
before deploying to a multi-instance environment.

---

## 12. زبان فارسی و چیدمان راست‌به‌چپ

کل فروشگاه و پنل مدیریت فارسی و RTL است. طراحی، رنگ‌ها، فاصله‌ها و ساختار بخش‌ها بدون تغییر مانده
است؛ فقط جهت صفحه، تایپوگرافی و محتوا فارسی شده‌اند.

- `<html lang="fa" dir="rtl">` در ریشه، `dir="rtl" lang="fa"` روی `.site-root` و همچنین روی پوسته و
  صفحهٔ ورود پنل مدیریت؛ سایدبار پنل از سمت راست باز می‌شود.
- قلم پیش‌فرض: **Vazirmatn** برای تیترها و متن (وزن تیتر ۵۰۰، ارتفاع خط ۱٬۳۲، فاصلهٔ حروف ۰). حروف
  فارسی هرگز letter-spacing نمی‌گیرند؛ لوگوتایپ لاتین HIVA همچنان با Instrument Serif نمایش داده
  می‌شود.
- همهٔ محتوای نمونه در `prisma/seed.ts` فارسی است: محصولات، دسته‌ها، مجموعه‌ها، بخش‌های صفحهٔ اصلی،
  بنرها، صفحات محتوایی، سفارش‌ها و درخواست‌ها.
- واحد پول **تومان** است (`currency: "IRT"`) و مبالغ به صورت «۱٬۸۵۰٬۰۰۰ تومان» با ارقام فارسی نمایش
  داده می‌شوند. در دیتابیس، مبلغ‌ها همان ساختار قبلی (تومان × ۱۰۰) را دارند تا محاسبات دقیق بمانند.
  فیلدهای قیمت در پنل با برچسب «تومان» نمایش داده می‌شوند.
- تاریخ‌ها با تقویم و ارقام فارسی (`fa-IR`) قالب‌بندی می‌شوند.
- صفحه‌ها از ویژگی‌های منطقی CSS (`text-start/end`، `ms/me`، `start/end`) استفاده می‌کنند تا RTL بدون
  بازنویسی استایل‌ها درست بماند.

برچسب‌ها، عنوان‌ها، جدول‌ها، فرم‌ها، پیام‌های موفقیت/خطا و متادیتای پنل مدیریت همگی فارسی‌اند؛
نام‌های داخلی (وضعیت‌ها مثل `ACTIVE`، شناسه‌ها، مسیرها و کدهای SKU) برای سازگاری با داده و منطق
دست‌نخورده مانده‌اند.
