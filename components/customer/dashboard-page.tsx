"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, CalendarDays, Heart, ShieldCheck } from "lucide-react"

import { buttonVariants } from "@/components/shared/ui/button"
import {
  EmptyState,
  PageIntro,
  Panel,
} from "@/components/shared/dashboard/dashboard-primitives"
import { cn } from "@/lib/shared/utils"
import { fetchCustomerBookings } from "@/lib/customer/bookings-api"
import type { CateringBooking } from "@/lib/shared/booking-types"

const bookingStatusLabel: Record<CateringBooking["status"], string> = {
  requested: "Request sent",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_progress: "Event in progress",
  completed: "Complete",
  cancelled: "Cancelled",
}

export function CustomerDashboardPage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="CUSTOMER DASHBOARD"
        title="Make room for a great gathering."
        description="Discover catering, keep your plans organized, and make your next event feel effortless."
        action={
          <Link
            href="/packages"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 shrink-0 gap-2 rounded-full bg-[var(--feastora-accent)] px-5 font-semibold text-[var(--feastora-night)] hover:bg-[var(--feastora-accent-hover)]"
            )}
          >
            Explore catering
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <Panel
          title="Upcoming bookings"
          description="Track each event from request to completion."
          icon={CalendarDays}
        >
          <UpcomingBookingPreview />
        </Panel>
        <Panel
          title="Saved caterers"
          description="A place for the services you want to revisit."
          icon={Heart}
        >
          <EmptyState
            title="No saved caterers yet"
            description="Explore the marketplace and keep your favorites close."
            icon={Heart}
          />
        </Panel>
      </div>

      <Panel
        title="A little more about you"
        description="Keep your contact details and profile image up to date."
        icon={ShieldCheck}
      >
        <Link
          href="/dashboard/profile"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
        >
          Manage your profile
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Panel>
    </div>
  )
}

function UpcomingBookingPreview() {
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchCustomerBookings()
      .then((result) => {
        if (active) setBookings(result)
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load your bookings"
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (isLoading) {
    return (
      <p role="status" className="text-sm text-[var(--feastora-muted)]">
        Loading your bookings...
      </p>
    )
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    )
  }

  if (!bookings.length) {
    return (
      <div>
        <EmptyState
          title="Your calendar is clear"
          description="When you book a catering service, your event details will appear here."
          icon={CalendarDays}
        />
        <Link
          href="/packages"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
        >
          Browse packages
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {bookings.slice(0, 2).map((booking) => (
        <Link
          key={booking.id}
          href="/dashboard/customer/bookings"
          className="flex items-center justify-between gap-4 rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-4 transition hover:border-[var(--feastora-accent)]"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[var(--feastora-ink)]">
              {booking.package.name}
            </span>
            <span className="mt-1 block text-xs text-[var(--feastora-muted)]">
              {new Date(booking.eventDate).toLocaleDateString("en-BD", {
                dateStyle: "medium",
              })}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-[var(--feastora-accent-deep)]">
            {bookingStatusLabel[booking.status]}
          </span>
        </Link>
      ))}
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
      >
        View all bookings
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
