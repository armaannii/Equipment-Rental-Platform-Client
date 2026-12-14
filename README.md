# RentEquip — Equipment Rental Platform (Client)

Professional equipment rental marketplace connecting **customers**, **equipment owners** and **admins**. Built on the existing Next.js 16 + Better Auth + Express + MongoDB project (formerly an events app; auth/JWT/theme infrastructure preserved).

## Features
- Public homepage: hero, 6 featured approved items (`/equipment/featured`, MongoDB limit), popular categories, why-choose-us, recent equipment, how-it-works, 4+ reviews (Framer Motion animations).
- All Equipment (`/equipment`): backend search (name/location), category/rental-type/price/availability filters, price & recent sorting, pagination, reset.
- Equipment details (`/equipment/[id]`): owner info, terms, favorites (unique per user), booking modal with live price breakdown. Guests are redirected to login with `?redirect=` preserved and returned after login.
- Booking + Stripe Checkout (via Express): server-side availability & pricing, 30-minute reservations, webhook-verified confirmation, `/payment-success` polling + `/payment-cancelled`.
- Dashboards: customer (My Rentals, Favorites, Profile), owner (Overview analytics, Add/My Equipment, rentals, Profile), admin (Overview, Users/roles, All Equipment approvals, All Rentals, Payment Records, Profile). Light/dark theme persisted in localStorage; custom 404/error/loading states.

## Stack
Next.js 16 (App Router, Tailwind v4), Better Auth (email/password + Google/GitHub, JWT plugin), Framer Motion, HeroUI, react-hot-toast. Business APIs live in the separate Express server repo — this app only calls them (`NEXT_PUBLIC_SERVER_URL`).

## Setup
```bash
npm install
npm run dev    # http://localhost:3000  (also regenerates AGENTS.md managed blocks)
npm run build  # production build (typechecks)
npm run lint
npx tsc --noEmit
```

## Environment (client `.env`, never commit secrets)
```
MONGODB_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
GOOGLE_CLIENT_ID= / GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID= / GITHUB_CLIENT_SECRET=
```
Server env (separate repo): `MONGODB_URL`, `CLIENT_URL`, `PORT`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `IMGBB_API_KEY`.

## Roles & auth
Roles are `customer | owner | admin`. Public signup offers Customer/Owner only (Better Auth `additionalFields.role`, server hook forces non-admin; Google defaults to customer). Passwords: ≥6 chars, ≥1 uppercase, ≥1 lowercase. The Express server verifies Better Auth JWTs via JWKS and loads the role from MongoDB — frontend roles/IDs are never trusted.

## Pricing & availability (shared rule with server)
Half-open UTC intervals `[start, end)`. `days = ceil((end-start)/day)`, min 1. Daily = days, Weekly = ceil(days/7), Monthly = ceil(days/30). Total = price × units × quantity, recomputed server-side. Availability = total quantity − sweep-line maximum concurrently reserved quantity among overlapping confirmed/active/unexpired `pending_payment` bookings.

## Routes
`/` · `/equipment` · `/equipment/[id]` · `/about` · `/contact` · `/how-it-works` · `/pages/log-in` · `/pages/sign-up` · `/dashboard/*` · `/payment-success` · `/payment-cancelled` · `/api/auth/[...all]` (Better Auth only; business logic stays in Express).
