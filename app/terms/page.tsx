import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"

const sections = [
  {
    title: "1. Accounts & Roles",
    body: "All newly registered accounts receive the customer role by default. Catering manager and administrator roles are assigned solely through Feastora platform administration. You are responsible for safeguarding your account credentials.",
  },
  {
    title: "2. Packages & Fixed Pricing",
    body: "Catering packages display a fixed per-person price and minimum guest requirement set by the catering manager. Final booking totals are calculated automatically on the server as (price per person × guest count) and cannot be modified from the client.",
  },
  {
    title: "3. Booking Workflow",
    body: "Customers submit booking requests with event date, location, guest count, and optional instructions. Managers confirm or decline requests based on availability. Once confirmed, managers progress events through Confirmed, Preparing, In Progress, and Completed.",
  },
  {
    title: "4. Pay-After-Completion Payments",
    body: "Full payment becomes available only after the catering manager marks an event as Completed. Payments are processed exclusively through verified online gateways (Stripe or SSLCommerz). Payment statuses update only after server-side verification.",
  },
  {
    title: "5. Content Moderation & Suspensions",
    body: "Feastora administrators may hide packages or suspend catering manager accounts temporarily or permanently to protect customers and maintain platform quality. Hidden packages are removed from public browsing, AI recommendations, saved lists, and new bookings.",
  },
]

export default function TermsPage() {
  return (
    <main className="bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[var(--feastora-night)] pt-36 pb-20 text-white sm:pt-40 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[8%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.2),transparent_68%)]"
        />
        <div className="mx-auto w-full max-w-4xl px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
          <p className="mt-7 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
            <FileText className="size-3.5" aria-hidden="true" />
            Legal
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-white/65">
            Clear guidelines for customers, catering managers, and partners
            using Feastora.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="space-y-5 rounded-[28px] border border-[var(--feastora-border)] bg-white p-6 shadow-[0_14px_40px_rgba(16,24,39,0.05)] sm:p-10">
          {sections.map((section) => (
            <article
              key={section.title}
              className="border-b border-[var(--feastora-border)]/70 pb-5 last:border-0 last:pb-0"
            >
              <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[var(--feastora-muted)]">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
