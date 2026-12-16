# RentEquip — Equipment Rental Platform (Client)

> A professional equipment rental marketplace connecting **customers**, **equipment
> owners**, and **admins** — browse verified equipment, book exact dates and
> quantities, pay securely via Stripe, and manage everything from role-based
> dashboards.

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black)
![React](https://img.shields.io/badge/React-19.3-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8)

---

## Live URL

| | URL |
|---|---|
| **Live site** | https://equipment-rental-platform-client-nine.vercel.app |
| **Local development** | http://localhost:3000 |
| **Source repository** | https://github.com/armaannii/Equipment-Rental-Platform-Client |
| **Backend API (separate repo)** | `NEXT_PUBLIC_SERVER_URL` — business logic (equipment, bookings, payments) lives in a separate Express server; this client only calls it. Local default: http://localhost:5000 |

## Purpose

RentEquip lets people rent professional equipment **only for as long as they
need it** — by the day, week, or month — across six categories: Construction,
Photography, Vehicles & Transportation, Agriculture, Electronics, and Event
equipment. Owners turn idle equipment into income with admin-approved listings,
and admins keep the marketplace trustworthy by approving equipment and
monitoring users, rentals, and payments. All prices are shown in Bangladeshi
Taka (৳ BDT).

- **Customers** — discover equipment, check live per-date availability, book,
  and pay online.
- **Owners** — list equipment (image upload included), manage their fleet, and
  track rentals of their gear.
- **Admins** — approve listings, manage user roles, and monitor all rentals and
  payment records.

## Key Features

### Public browsing
- Search-first homepage: hero search (name + location), stats bar, 6 popular
  category cards, featured equipment (`/equipment/featured`), recently added
  equipment, "why choose us", how-it-works steps, and customer reviews —
  animated with Framer Motion and scroll reveals.
- **All Equipment** explorer (`/equipment`): server-backed search by
  name/location, filters for category, rental type, price range, and
  availability, sorting (recent / price ↑↓), pagination, and filter reset.
- Equipment details (`/equipment/[id]`): owner info, terms, condition, live
  availability, and a **booking modal with a live price breakdown**. Guests are
  redirected to login with `?redirect=` preserved and returned after sign-in.

### Booking & payments
- Booking holds units for **30 minutes** during Stripe Checkout, then confirms
  only after **webhook verification** on the server.
- `/payment-success` polls booking status; `/payment-cancelled` handles
  abandonment. Cancelling a rental is available from My Rentals.

### Role-based dashboards (`/dashboard/*`)
- **Shared:** Overview analytics (stat cards + monthly chart), Profile with
  editable contact details.
- **Customer:** My Rentals (status tracking, cancellation), Favorites (unique
  per user).
- **Owner:** Add Equipment (image upload via the server → ImageBB, or paste an
  image URL; new listings start as *pending*), My Equipment (edit/delete),
  rentals of your equipment (start/complete transitions).
- **Admin:** All Users (role management), All Equipment (approve/reject with
  status filters), All Rentals (monitoring + status transitions), Payment
  Records (Stripe checkout session & payment-intent IDs).

### Auth, UX & polish
- Email/password + Google/GitHub sign-in (Better Auth). Passwords require
  ≥ 6 characters with at least one uppercase, one lowercase, and one number.
  Public signup offers **Customer** or **Owner** only — the server forces any
  other role (including "admin") back to customer.
- Light/dark theme persisted in `localStorage`, custom loading skeletons,
  404 / error / global-error pages, toast notifications, and responsive
  layouts throughout.

## Tech Stack & NPM Packages

### Runtime / production dependencies (`dependencies`)

| Package | Version | Used for |
|---|---|---|
| `next` | 16.4.6 | React framework (App Router, Turbopack) |
| `react` / `react-dom` | 19.3.0 | UI runtime |
| `better-auth` | ^1.7.28 | Auth — email/password, Google/GitHub OAuth, JWT plugin (`src/lib/auth.ts`) |
| `@better-auth/mongo-adapter` | ^1.7.28 | MongoDB adapter for Better Auth sessions/users |
| `mongodb` | ^7.9.1 | MongoDB client for the auth database (`Rental_Platform_DB`) |
| `@heroui/react` + `@heroui/styles` | ^3.2.8 | Form components (`Form`, `TextField`, `Input`, `Button`…) on auth pages |
| `@base-ui/react` | ^1.9.0 | Headless primitives behind the shadcn-style UI (`base-nova`) |
| `class-variance-authority` | ^0.7.1 | Variant styling for UI components |
| `cn` | ^0.5.2 | Class-name merging — imported as `import { cn } from "cn"` |
| `framer-motion` | ^15.0.2 | Page/hero/scroll animations |
| `lucide-react` | ^1.80.0 | Icons throughout the UI |
| `lucide-brands` | ^1.2.0 | Brand icons (GitHub) on auth pages |
| `react-hot-toast` | ^2.6.1 | Toast notifications (booking, uploads, errors) |
| `shadcn` | ^4.23.0 | UI component tooling; `shadcn/tailwind.css` theme import |
| `tw-animate-css` | ^1.4.0 | Tailwind animation utilities |
| `resend` | ^6.40.0 | Installed but unused — email notifications are not implemented (optional requirement) |

### Dev dependencies (`devDependencies`)

| Package | Version | Used for |
|---|---|---|
| `typescript` | ^5 | Type checking (`npx tsc --noEmit`) |
| `@types/node`, `@types/react`, `@types/react-dom` | ^20 / ^19 | Type definitions |
| `tailwindcss` + `@tailwindcss/turbopack` | 4.3.3 | Tailwind v4 (CSS-first config in `src/app/globals.css`; compiled via Turbopack — no PostCSS config) |
| `daisyui` | ^5.8.2 | Loaded as a Tailwind plugin in `globals.css` |
| `eslint` + `eslint-config-next` | ^9 / 16.4.6 | Linting (`npm run lint`) |
| `babel-plugin-react-compiler` | 1.0.0 | React Compiler support |

### External services & "others"
- **Express API server (separate repo)** — all business data and logic:
  equipment catalog/search, availability & pricing, bookings, Stripe
  checkout/webhooks, image uploads, payments. This repo calls it via
  `NEXT_PUBLIC_SERVER_URL` with Better Auth JWT bearer tokens (`src/lib/api.ts`).
- **MongoDB Atlas** — user/session store for Better Auth (via the Mongo adapter).
- **Stripe** — Checkout + webhooks, executed on the server; the client only
  redirects to the returned checkout URL.
- **ImageBB** — owner image uploads, proxied through the server (`/uploads/image`).
- **Google & GitHub OAuth** — social sign-in providers.
- **Remote images** — Pexels / Unsplash / `i.ibb.co` / `ui-avatars.com`
  (allow-listed in `next.config.ts`).

## Project Structure

```
src/
├── app/                     # App Router pages & routes
│   ├── page.tsx             # Homepage
│   ├── equipment/           # Catalog (/equipment) & details (/equipment/[id])
│   ├── dashboard/           # Role-based dashboards (customer / owner / admin)
│   ├── pages/               # /pages/log-in, /pages/sign-up
│   ├── payment-success/ · payment-cancelled/
│   ├── about/ · contact/ · how-it-works/
│   └── api/auth/[...all]/   # Better Auth catch-all route (only API route here)
├── components/
│   ├── layout/              # Navbar, footer, theme toggle
│   ├── equipment/           # EquipmentCard, BookingModal
│   ├── dashboard/           # Shared dashboard tables/cards/forms
│   ├── auth/                # Auth shell & password toggle
│   └── ui/                  # Button, Avatar, Reveal, SectionHeading, Skeleton
└── lib/
    ├── auth.ts              # Better Auth server config (MongoDB, JWT, roles)
    ├── auth-client.ts       # Client hooks (useSession, signIn, signUp)
    ├── api.ts               # API_URL, apiFetch, BDT money formatter (৳)
    ├── type.ts              # Equipment / Booking / Payment types, categories
    └── ui.ts                # Shared button styles
```

## Routes

`/` · `/equipment` · `/equipment/[id]` · `/about` · `/contact` ·
`/how-it-works` · `/pages/log-in` · `/pages/sign-up` · `/dashboard/*`
(overview, my-rentals, favorites, add-equipment, my-equipment, owner-rentals,
users, all-equipment, all-rentals, payments, profile) · `/payment-success` ·
`/payment-cancelled`

## Roles, Pricing & Availability Rules

- **Roles:** `customer | owner | admin`, loaded from the server
  (`/users/me`) — never trusted from the frontend. The Express server verifies
  Better Auth JWTs via JWKS and reads the role from MongoDB.
- **Pricing (shared client/server rule):** half-open UTC intervals
  `[start, end)`; `days = ceil((end − start) / day)`, minimum 1.
  Daily = days · Weekly = `ceil(days/7)` · Monthly = `ceil(days/30)`.
  Total = price × units × quantity, **recomputed server-side** (the modal
  breakdown is display-only).
- **Availability:** total quantity − sweep-line maximum concurrently reserved
  quantity across overlapping confirmed/active/unexpired `pending_payment`
  bookings — so units can never be double-booked.

## Getting Started

**Prerequisites:** Node.js 20+, npm, a MongoDB database (for Better Auth), and
the separate Express API server running (see its env below).

```bash
npm install
npm run dev     # http://localhost:3000 (Turbopack; also regenerates AGENTS.md blocks)
npm run build   # production build (also type-checks)
npm run lint    # ESLint
npx tsc --noEmit
```

### 1. Client environment (`.env` — never commit secrets)

```
MONGODB_URL=                                  # MongoDB connection string (auth DB)
DB_NAME=Rental_Platform_DB
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:5000  # Express API server
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...   # pilot: TEST MODE ONLY (no real charges); secret key lives only in the server .env
GOOGLE_CLIENT_ID= / GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID= / GITHUB_CLIENT_SECRET=
```

### 2. Server environment (separate repo)

`MONGODB_URL`, `CLIENT_URL`, `PORT`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `IMGBB_API_KEY`

### 3. Deploying
Set `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URL`, and
`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to the live values, register the live
domain as an OAuth callback in Google/GitHub, point Stripe webhooks at the
live server, and replace the **Live URL** TODO at the top of this file.

**Pilot/testing:** keep every Stripe key in test mode (`pk_test_…` / `sk_test_…` +
test-mode `whsec_…`); locally forward webhooks with
`stripe listen --forward-to localhost:5000/payments/webhook` and test with card
`4242 4242 4242 4242` (any future expiry/CVC) — no real money is charged. For
launch, swap all three values to their live counterparts at the same time
(server `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` + client publishable key),
remove the test-card hint in the booking modal, and redeploy — no code changes.

## Notes
- This repo is the **client only** — the sole API route is
  `/api/auth/[...all]`; all marketplace/payment logic lives in the Express server.
- Without the backend running, the homepage and catalog render their empty
  states instead of crashing.
- License: private (`"private": true` in `package.json`) — no license file.
