# Feastora repository instructions

## Next.js version

This is Next.js 16.5.1 with React 19.3.1. It is not the same API and convention set as older Next.js releases. Before changing App Router, layout, page, font, or server/client behavior, read the relevant guide under `node_modules/next/dist/docs/`. Also preserve the Next.js upgrade reminders in `AGENTS.md`.

## Current implementation scope

The Feastora frontend is the implementation scope. Implement and refine frontend experiences only; backend integration is deferred until later. Do not add Express routes, MongoDB models, BetterAuth server setup, JWT verification middleware, payment verification, or Gemini API server code in the current phase.

When building frontend surfaces, use the project-wide Customer, Catering Manager, and Admin roles. Preserve these route areas in navigation and dashboard work:

- Public: `/`, `/packages`, `/packages/[id]`, `/about`, `/contact`, `/login`, `/register`
- Customer: `/dashboard/customer` and its packages, bookings, booking details, and profile routes
- Manager: `/dashboard/manager` and its packages, bookings, events, payments, and profile routes
- Admin: `/dashboard/admin` and its managers, customers, packages, categories, bookings, and transactions routes

Until real APIs exist, use typed mock data or explicitly mocked async boundaries and include loading, empty, and error states for package listings, dashboards, forms, payments, notifications, and AI chat UI.

## Commands

- Start the development server: `npm run dev`
- Create a production build: `npm run build`
- Run the production build locally: `npm run start`
- Run all ESLint checks: `npm run lint`
- Lint one file: `npm run lint -- app/page.tsx` (replace the path for another file)
- Run the strict TypeScript check: `npm run typecheck`
- Format TypeScript and TSX files: `npm run format`

There is currently no test script or test runner. Do not report test success unless tests are explicitly added and run.

## Architecture

- `app/layout.tsx` is the required root layout. It installs global CSS, Geist and Geist Mono, and the theme provider around every route.
- `app/page.tsx` is the `/` route.
- `app/globals.css` imports Tailwind CSS, `tw-animate-css`, and shadcn Tailwind styles, then defines the project color and radius variables used by Tailwind utilities.
- `components/theme-provider.tsx` is a client component that provides `next-themes` and implements the `d` key shortcut for toggling light/dark mode.
- `components/ui/` contains reusable shadcn/ui-style primitives. `lib/utils.ts` re-exports `cn` from `cn`.
- TypeScript uses the `@/*` alias for repository-root imports, as configured in `tsconfig.json`.

## Conventions

- Use App Router files and exports. Pages belong in `app/**/page.tsx`; route-wide wrapping belongs in `app/**/layout.tsx`.
- Use the existing `@/` import alias rather than long relative paths.
- Use Tailwind utility classes and the semantic CSS variables in `app/globals.css` (for example, `bg-background`, `text-foreground`, `text-muted-foreground`) so light and dark themes remain consistent.
- UI primitives use Base UI and `class-variance-authority`. When changing or adding components under `components/ui/`, preserve the `cn(...)` class merge pattern and exported variant API.
- Add shadcn components with `npx shadcn@latest add <component>` and import them as `@/components/ui/<component>`.
