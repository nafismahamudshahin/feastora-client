"use client"

import Link from "next/link"
import { ArrowRight, CreditCard } from "lucide-react"

import {
  EmptyState,
  PageIntro,
  Panel,
} from "@/components/shared/dashboard/dashboard-primitives"

export default function CustomerPaymentsPage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="CUSTOMER DASHBOARD"
        title="Keep every payment in view."
        description="Review what you have paid, what is due, and payment methods for your events."
        action={
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-[var(--feastora-accent)] px-5 text-sm font-semibold text-[var(--feastora-night)] transition hover:bg-[var(--feastora-accent-hover)] sm:self-auto"
          >
            View my bookings
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <Panel
        title="Payment history"
        description="Your completed and pending payments will appear here."
        icon={CreditCard}
      >
        <EmptyState
          title="No payments yet"
          description="Once you pay for a catering booking, your transaction details will show up here."
          icon={CreditCard}
        />
      </Panel>
    </div>
  )
}
