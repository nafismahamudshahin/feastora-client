# Feastora — Catering Service Management Platform (Client)

**Live URL:** https://feastorabd.vercel.app  
**Backend Repository:** https://github.com/nafismahamudshahin/feastora-server

## Purpose

Feastora connects customers planning weddings, birthdays, corporate events, outdoor gatherings, and family celebrations with professional catering managers in one centralized platform. Customers discover fixed-price packages, compare menus, submit booking requests, track event progress, and pay in full only after service delivery. Catering managers manage packages, menus, booking requests, live events, and earnings. Administrators oversee the entire marketplace, users, categories, package visibility, and platform revenue.

## Key Features

- **Public Marketplace & Landing Experience**
  - Animated hero carousel, popular catering categories, featured dynamic packages, how-it-works workflow, why-choose section, dynamic customer testimonials carousel, and partner CTA.
  - Full catering catalog (`/packages`) with **backend-powered search, category filter, price range filter, sorting, and pagination**.
  - Package detail view (`/packages/[id]`) with included dishes, pricing, wishlist save toggle, and post-event verified reviews.
  - About Us, Contact, Terms of Service, Privacy Policy, custom 404, Error boundary, Global Error, Loading, and Unauthorized (403) pages.
- **Authentication & Role-Based Access Control (Better Auth + JWT)**
  - Email/password registration and login plus Google OAuth support.
  - MongoDB adapter with default `customer` role (`input: false` prevents privilege escalation).
  - Short-lived ES256 JWTs issued via Better Auth's JWT plugin and verified on the Express backend.
  - Persistent sessions on private route refresh without redirecting authenticated users to login.
- **Customer Dashboard (`/dashboard/customer`)**
  - Real-time overview with total spent, active bookings, completed events, saved packages, profile completion banner, upcoming events, and recent payments.
  - Booking management (`/dashboard/customer/bookings`) with 5-stage progress tracker and **pay-after-completion** verified online checkout (**Stripe** & **SSLCommerz**).
  - Saved packages wishlist (`/dashboard/customer/saved-packages`) and payment history ledger (`/dashboard/customer/payments`) with CSV export.
  - Package reviews (after completed & paid event) and Feastora platform reviews (after 2+ completed & paid events).
- **Catering Manager Dashboard (`/dashboard/manager`)**
  - Real-time command center with MongoDB-aggregated earnings, booking demand charts (`3M`/`6M`/`12M`), event pipeline donut chart, inline request inbox, upcoming countdowns, and top packages.
  - Package CRUD (create/edit/list with embedded menu items) and suspension awareness banner.
  - Booking requests (`/dashboard/manager/booking-requests`), live event schedule progression (`/dashboard/manager/events`), and payments/revenue overview (`/dashboard/manager/payments`) with gateway split and CSV export.
- **Admin Console (`/dashboard/admin`)**
  - Platform overview with MongoDB `$facet` aggregations, revenue/booking trends, booking lifecycle donut chart, popular packages leaderboard, gateway health, and filterable recent transactions.
  - Manager directory (`/dashboard/admin/managers`) with server-side search, package counts, and **temporary (custom days) or lifetime suspension** — automatically hiding all packages of suspended managers site-wide.
  - Customers (`/dashboard/admin/customers`), Packages moderation with **hide/unhide & delete** (`/dashboard/admin/packages`), Categories with **create/delete** (`/dashboard/admin/categories`), Bookings inspector (`/dashboard/admin/bookings`), and Transactions ledger with CSV export (`/dashboard/admin/transactions`).
- **AI Catering Assistant**
  - Floating conversational assistant grounded on live, non-hidden catering packages via Gemini (with OpenAI fallback) proxied securely through the backend.

## Route Structure

- Public: `/`, `/packages`, `/packages/[id]`, `/packages/[id]/book`, `/about`, `/contact`, `/terms`, `/privacy`, `/login`, `/signup`, `/unauthorized`
- Customer: `/dashboard/customer`, `/dashboard/customer/bookings`, `/dashboard/customer/payments`, `/dashboard/customer/saved-packages`
- Manager: `/dashboard/manager`, `/dashboard/manager/packages`, `/dashboard/manager/packages/new`, `/dashboard/manager/packages/[id]/edit`, `/dashboard/manager/booking-requests`, `/dashboard/manager/events`, `/dashboard/manager/payments`
- Admin: `/dashboard/admin`, `/dashboard/admin/managers`, `/dashboard/admin/customers`, `/dashboard/admin/packages`, `/dashboard/admin/categories`, `/dashboard/admin/bookings`, `/dashboard/admin/transactions`
- Shared Account: `/dashboard/profile`

## Environment Variables

Copy `.env.example` to `.env` (never commit real secrets):

```env
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=<random-secret-at-least-32-characters>
MONGODB_URI=<your-mongodb-connection-string>
FEASTORA_SERVER_URL=http://localhost:5000
GOOGLE_CLIENT_ID=<optional-google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<optional-google-oauth-client-secret>
```

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Useful scripts: `npm run build`, `npm run start`, `npm run typecheck`, `npm run lint`, `npm run format`.

## NPM Packages Used

### Dependencies
- `next` (`16.5.1`), `react` (`19.3.1`), `react-dom` (`19.3.1`)
- `better-auth` (`^1.7.31`), `mongodb` (`^7.10.1`)
- `@base-ui/react`, `@heroui/react`, `shadcn`, `lucide-react`, `class-variance-authority`, `clsx`, `cn`, `tailwind-merge`, `tw-animate-css`
- `framer-motion`, `recharts`, `embla-carousel-react`, `sonner`, `next-themes`
- `react-hook-form`, `@hookform/resolvers`, `zod`, `axios`, `date-fns`

### Dev Dependencies
- `typescript`, `@types/node`, `@types/react`, `@types/react-dom`
- `tailwindcss`, `@tailwindcss/postcss`, `prettier`, `prettier-plugin-tailwindcss`
- `eslint`, `eslint-config-next`
