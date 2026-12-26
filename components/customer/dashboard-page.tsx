"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  CircleDollarSign,
  CreditCard,
  Heart,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react"

import {
  BOOKING_STATUS_META,
  TRANSACTION_STATUS_META,
  formatBdt,
  formatCompactBdt,
  formatMethodLabel,
  formatShortDate,
} from "@/components/admin/overview/format"
import type { TransactionStatus } from "@/lib/admin/overview-api"
import { fetchCustomerBookings } from "@/lib/customer/bookings-api"
import { fetchSavedPackages } from "@/lib/customer/saved-packages-api"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { authClient } from "@/lib/shared/auth-client"
import type { CateringBooking } from "@/lib/shared/booking-types"
import { getProfileCompletion } from "@/lib/shared/profile-completion"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { SAVED_PACKAGES_EVENT } from "@/lib/shared/saved-packages"
import { cn } from "@/lib/shared/utils"

function getCountdownLabel(iso: string, nowMs: number) {
  const target = new Date(iso)
  if (Number.isNaN(target.getTime())) return null
  const diffDays = Math.ceil((target.getTime() - nowMs) / (24 * 60 * 60 * 1000))
  if (diffDays < 0) return "Past date"
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Tomorrow"
  return `In ${diffDays}d`
}

function getPaymentStatusLabel(booking: CateringBooking): TransactionStatus {
  if (booking.status === "cancelled") return "Cancelled"
  const status = booking.payment.status
  if (status === "paid") return "Paid"
  if (status === "failed") return "Failed"
  if (status === "refunded") return "Refunded"
  if (status === "manual_pending") return "Awaiting Review"
  if (status === "checkout_pending") return "Checkout"
  if (status === "due") return "Due"
  return "Pending"
}

function CustomerOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-[136px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[136px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white p-5"
          />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="h-[340px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[340px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
      </div>
    </div>
  )
}

export function CustomerDashboardPage() {
  const prefersReducedMotion = useReducedMotion()
  const { data: session } = authClient.useSession()
  const user = session?.user
  const firstName = user?.name?.trim().split(/\s+/)[0] || ""
  const profileCompletion = user ? getProfileCompletion(user) : null

  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [savedPackages, setSavedPackages] = useState<PublicCateringPackage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [nowMs] = useState(() => Date.now())

  const loadAll = useCallback(async (isInitial = false) => {
    if (isInitial) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      const [bookingsResult, savedResult] = await Promise.all([
        fetchCustomerBookings(),
        fetchSavedPackages(),
      ])
      setBookings(bookingsResult)
      setSavedPackages(savedResult.packages)
      setError(null)
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your dashboard"
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([fetchCustomerBookings(), fetchSavedPackages()])
      .then(([bookingsResult, savedResult]) => {
        if (!active) return
        setBookings(bookingsResult)
        setSavedPackages(savedResult.packages)
        setError(null)
      })
      .catch((requestError: unknown) => {
        if (!active) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load your dashboard"
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    const onSavedChange = () => {
      void fetchSavedPackages()
        .then((res) => {
          if (active) setSavedPackages(res.packages)
        })
        .catch(() => {})
    }
    window.addEventListener(SAVED_PACKAGES_EVENT, onSavedChange)
    return () => {
      active = false
      window.removeEventListener(SAVED_PACKAGES_EVENT, onSavedChange)
    }
  }, [])

  const stats = useMemo(() => {
    let spentPaisa = 0
    let dueCount = 0
    let duePaisa = 0
    let completedCount = 0
    let activeCount = 0

    for (const b of bookings) {
      if (b.payment.status === "paid") spentPaisa += b.totalAmountInPaisa
      if (b.status === "completed") {
        completedCount += 1
        if (b.payment.status === "due") {
          dueCount += 1
          duePaisa += b.totalAmountInPaisa
        }
      }
      if (
        ["requested", "confirmed", "preparing", "in_progress"].includes(
          b.status
        )
      ) {
        activeCount += 1
      }
    }

    return {
      totalSpentBdt: Math.round(spentPaisa / 100),
      dueCount,
      dueBdt: Math.round(duePaisa / 100),
      completedCount,
      activeCount,
      savedCount: savedPackages.length,
    }
  }, [bookings, savedPackages.length])

  const upcomingBookings = useMemo(() => {
    return bookings
      .filter((item) =>
        ["requested", "confirmed", "preparing", "in_progress"].includes(
          item.status
        )
      )
      .sort(
        (a, b) =>
          new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
      )
      .slice(0, 3)
  }, [bookings])

  const recentPayments = useMemo(() => {
    return bookings
      .filter(
        (item) =>
          item.status === "completed" ||
          item.payment.status === "paid" ||
          item.payment.status === "manual_pending" ||
          item.payment.status === "checkout_pending"
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
      .slice(0, 4)
  }, [bookings])

  return (
    <div className="space-y-6 sm:space-y-7">
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.42,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative isolate overflow-hidden rounded-[26px] bg-[linear-gradient(115deg,#101827_0%,#17263a_58%,#1e334a_100%)] px-6 py-7 text-white shadow-[0_22px_55px_rgba(16,24,39,0.16)] sm:px-9 sm:py-8"
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-20 -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.25),transparent_68%)]"
          animate={
            prefersReducedMotion
              ? undefined
              : { x: [0, 12, 0], y: [0, -8, 0] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.18),transparent_68%)]"
          animate={
            prefersReducedMotion
              ? undefined
              : { x: [0, -10, 0], y: [0, 8, 0] }
          }
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
              <Sparkles
                className="size-3.5 text-[var(--feastora-accent-bright)]"
                aria-hidden="true"
              />
              Customer space · Plan effortlessly
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              {firstName ? `Welcome back, ${firstName}` : "Your gatherings,"}{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                organized
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Track your catering bookings, revisit saved favorites, and manage
              payments for every celebration in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAll(false)}
              disabled={isLoading || isRefreshing}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:opacity-60"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  (isLoading || isRefreshing) && "animate-spin"
                )}
                aria-hidden="true"
              />
              {isRefreshing ? "Updating..." : "Refresh"}
            </button>
            <Link
              href="/packages"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-5 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
            >
              Explore packages
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.section>

      {profileCompletion && !profileCompletion.isComplete && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 rounded-[22px] border border-[#f5d5a6] bg-[linear-gradient(120deg,#fffaf0_0%,#ffffff_100%)] p-5 shadow-[0_10px_28px_rgba(224,161,74,0.1)] sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fdf3e3] text-[#8a5912]">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                Complete your profile to unlock quick booking (
                {profileCompletion.percentage}%)
              </p>
              <div className="mt-2 h-2 w-full max-w-xs overflow-hidden rounded-full bg-[#efe5d7]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileCompletion.percentage}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.7 }}
                  className="h-full rounded-full bg-[var(--feastora-accent)]"
                />
              </div>
            </div>
          </div>
          <Link
            href="/dashboard/profile"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-full bg-[var(--feastora-night)] px-4 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] sm:self-center"
          >
            Finish profile
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </motion.div>
      )}

      {isLoading ? (
        <CustomerOverviewSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#f3c9c2] bg-white p-6 sm:flex-row sm:items-center"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#b43e2d]">
            <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void loadAll(true)}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.36 }}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#17263a_0%,#101827_100%)] p-5 text-white shadow-[0_14px_34px_rgba(16,24,39,0.2)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.26),transparent_68%)]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white/70">
                    Total spent
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold tabular-nums">
                    {formatCompactBdt(stats.totalSpentBdt)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7ef0dd]">
                  <CircleDollarSign className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="relative mt-4 text-[11px] font-medium text-white/60 tabular-nums">
                {stats.dueCount > 0
                  ? `${stats.dueCount} event${stats.dueCount === 1 ? "" : "s"} due (${formatCompactBdt(stats.dueBdt)})`
                  : "All completed events settled"}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.36,
                delay: prefersReducedMotion ? 0 : 0.05,
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Active bookings
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.activeCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf2fd] text-[#2f52a3]">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Upcoming &amp; in-progress events
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.36,
                delay: prefersReducedMotion ? 0 : 0.1,
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Completed events
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.completedCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                {stats.completedCount >= 2
                  ? "Eligible to review Feastora"
                  : "Celebrations hosted so far"}
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.36,
                delay: prefersReducedMotion ? 0 : 0.15,
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Saved packages
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.savedCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                  <Heart className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Menus saved to revisit later
              </p>
            </motion.div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
            <motion.section
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.44,
                delay: prefersReducedMotion ? 0 : 0.16,
              }}
              className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#edf2fd] text-[#2f52a3]">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                      Upcoming bookings
                    </h2>
                    <p className="text-xs text-[var(--feastora-muted)]">
                      Track your celebrations from request to serving.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/customer/bookings"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-ink)]"
                >
                  All bookings
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>

              {upcomingBookings.length ? (
                <div className="mt-5 space-y-3">
                  {upcomingBookings.map((booking) => {
                    const statusMeta =
                      BOOKING_STATUS_META[booking.status] ??
                      BOOKING_STATUS_META.requested
                    const countdown = getCountdownLabel(
                      booking.eventDate,
                      nowMs
                    )
                    const date = new Date(booking.eventDate)
                    const day = Number.isNaN(date.getTime())
                      ? "—"
                      : String(date.getDate())
                    const month = Number.isNaN(date.getTime())
                      ? ""
                      : date.toLocaleString("en-US", { month: "short" })

                    return (
                      <Link
                        key={booking.id}
                        href="/dashboard/customer/bookings"
                        className="group flex flex-col justify-between gap-4 rounded-2xl border border-[var(--feastora-border)]/85 bg-[var(--feastora-paper)]/60 p-4 transition hover:border-[var(--feastora-accent)]/50 hover:bg-white hover:shadow-[0_10px_24px_rgba(16,24,39,0.05)] sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex w-13 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--feastora-night)] py-2 text-white">
                            <span className="text-[10px] font-bold tracking-wider text-[var(--feastora-accent-bright)] uppercase">
                              {month}
                            </span>
                            <span className="font-serif text-xl leading-none font-semibold tabular-nums">
                              {day}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                  statusMeta.pillClass
                                )}
                              >
                                {statusMeta.label}
                              </span>
                              {countdown && (
                                <span className="text-[11px] font-bold text-[var(--feastora-accent-deep)]">
                                  {countdown}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                              {booking.package.name}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--feastora-muted)]">
                              <span className="inline-flex items-center gap-1">
                                <UsersRound
                                  className="size-3"
                                  aria-hidden="true"
                                />
                                {booking.guestCount} guests
                              </span>
                              <span className="inline-flex min-w-0 items-center gap-1">
                                ·{" "}
                                <MapPin
                                  className="size-3 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="truncate">
                                  {booking.eventLocation}
                                </span>
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <span className="text-sm font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatBdt(
                              Math.round(booking.totalAmountInPaisa / 100)
                            )}
                          </span>
                          <ArrowRight
                            className="size-4 text-[var(--feastora-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--feastora-accent-deep)]"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
                  <CalendarDays
                    className="size-6 text-[var(--feastora-muted)]/60"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
                    Your calendar is clear
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[var(--feastora-muted)]">
                    Discover curated catering menus and book your next event.
                  </p>
                  <Link
                    href="/packages"
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)]"
                  >
                    Browse packages
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </motion.section>

            <motion.section
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.44,
                delay: prefersReducedMotion ? 0 : 0.22,
              }}
              className="flex flex-col rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                    <Heart className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                      Saved favorites
                    </h2>
                    <p className="text-xs text-[var(--feastora-muted)]">
                      Menus you hearted.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/customer/saved-packages"
                  className="text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
                >
                  View all
                </Link>
              </div>

              {savedPackages.length ? (
                <div className="mt-5 space-y-2.5">
                  {savedPackages.slice(0, 4).map((pkg) => {
                    const safeImage = getSafeProfileImageUrl(pkg.imageUrl)
                    return (
                      <Link
                        key={pkg.id}
                        href={`/packages/${encodeURIComponent(pkg.id)}`}
                        className="group flex items-center gap-3 rounded-2xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/60 p-3 transition hover:border-[var(--feastora-accent)]/50 hover:bg-white"
                      >
                        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]">
                          {safeImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={safeImage}
                              alt={pkg.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <UtensilsCrossed
                              className="size-4"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                            {pkg.name}
                          </p>
                          <p className="text-[11px] text-[var(--feastora-muted)] tabular-nums">
                            ৳{pkg.pricePerPerson.toLocaleString("en-BD")} /
                            guest
                          </p>
                        </div>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-[var(--feastora-muted)] transition group-hover:text-[var(--feastora-accent-deep)]"
                          aria-hidden="true"
                        />
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-10 text-center">
                  <Heart
                    className="size-6 text-[var(--feastora-muted)]/60"
                    aria-hidden="true"
                  />
                  <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
                    No saved menus yet
                  </p>
                  <p className="mt-1 max-w-[200px] text-xs text-[var(--feastora-muted)]">
                    Tap the heart on any package to keep it handy.
                  </p>
                </div>
              )}
            </motion.section>
          </div>

          <motion.section
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
            className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <CreditCard className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                    Recent payments
                  </h2>
                  <p className="text-xs text-[var(--feastora-muted)]">
                    Latest billing activity for your completed events.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/customer/payments"
                className="inline-flex items-center gap-1 rounded-full bg-[var(--feastora-night)] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
              >
                Payment history
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentPayments.length ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {recentPayments.map((booking) => {
                  const displayStatus = getPaymentStatusLabel(booking)
                  const meta =
                    TRANSACTION_STATUS_META[displayStatus] ??
                    TRANSACTION_STATUS_META.Pending
                  return (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/60 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                          {booking.package.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                          {formatMethodLabel(
                            booking.payment.method ?? "Unselected"
                          )}{" "}
                          · {formatShortDate(booking.eventDate)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-[var(--feastora-ink)] tabular-nums">
                          {formatBdt(
                            Math.round(booking.totalAmountInPaisa / 100)
                          )}
                        </p>
                        <span
                          className={cn(
                            "mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            meta.badge
                          )}
                        >
                          <span
                            className={cn("size-1.5 rounded-full", meta.dot)}
                          />
                          {displayStatus}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="mt-5 rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-8 text-center text-xs text-[var(--feastora-muted)]">
                Payments become available once your catering event is marked
                complete.
              </p>
            )}
          </motion.section>
        </>
      )}
    </div>
  )
}
