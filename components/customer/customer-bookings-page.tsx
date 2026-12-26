"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Globe,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  UsersRound,
  Wallet,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatShortDate,
} from "@/components/admin/overview/format"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  cancelCustomerBooking,
  fetchCustomerBookings,
  requestCustomerBookingPayment,
  verifyCustomerStripePayment,
} from "@/lib/customer/bookings-api"
import type {
  BookingPaymentMethod,
  BookingStatus,
  CateringBooking,
} from "@/lib/shared/booking-types"
import { cn } from "@/lib/shared/utils"

import { MANUAL_CHANNEL_LABELS } from "./manual-payment-modal"

const progressStatuses: BookingStatus[] = [
  "requested",
  "confirmed",
  "preparing",
  "in_progress",
  "completed",
]

const statusLabels: Record<BookingStatus, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
}

const paymentMethodLabel: Record<BookingPaymentMethod, string> = {
  stripe: "Stripe",
  sslcommerz: "SSLCommerz",
  manual: "Manual payment",
}

type BookingTab = "all" | "active" | "completed" | "due" | "cancelled"

const FILTER_TABS: { value: BookingTab; label: string }[] = [
  { value: "all", label: "All bookings" },
  { value: "active", label: "Upcoming" },
  { value: "completed", label: "Completed" },
  { value: "due", label: "Payment due" },
  { value: "cancelled", label: "Cancelled" },
]

function BookingsSkeleton() {
  return (
    <div role="status" aria-label="Loading your bookings" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-[126px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[126px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white"
          />
        ))}
      </div>
      <div className="h-[260px] animate-pulse rounded-[24px] border border-[var(--feastora-border)] bg-white" />
      <div className="h-[260px] animate-pulse rounded-[24px] border border-[var(--feastora-border)] bg-white" />
    </div>
  )
}

export function CustomerBookingsPage() {
  const prefersReducedMotion = useReducedMotion()
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null)
  const [workingBookingId, setWorkingBookingId] = useState<string | null>(null)
  const [bookingToCancel, setBookingToCancel] =
    useState<CateringBooking | null>(null)
  const [cancelReason, setCancelReason] = useState("")
  const [isCancelling, setIsCancelling] = useState(false)
  const [tab, setTab] = useState<BookingTab>("all")
  const [search, setSearch] = useState("")

  const loadBookings = useCallback(async (isInitial = false) => {
    if (isInitial) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      setBookings(await fetchCustomerBookings())
      setError(null)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your bookings"
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const currentUrl = new URL(window.location.href)
    const returnedFromStripe =
      currentUrl.searchParams.get("payment") === "success"
    const returnedBookingId = currentUrl.searchParams.get("bookingId")
    const returnedSessionId = currentUrl.searchParams.get("session_id")

    if (currentUrl.searchParams.has("payment")) {
      currentUrl.searchParams.delete("payment")
      currentUrl.searchParams.delete("bookingId")
      currentUrl.searchParams.delete("session_id")
      window.history.replaceState(
        {},
        "",
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
      )
    }

    fetchCustomerBookings()
      .then(async (result) => {
        const pendingStripePayments = result.filter(
          (booking) =>
            booking.payment.status === "checkout_pending" &&
            booking.payment.method === "stripe"
        )
        const verificationResults = await Promise.allSettled(
          pendingStripePayments.map((booking) =>
            verifyCustomerStripePayment(
              booking.id,
              returnedFromStripe && booking.id === returnedBookingId
                ? (returnedSessionId ?? undefined)
                : undefined
            )
          )
        )
        const verificationFailed = verificationResults.some(
          (verification) => verification.status === "rejected"
        )
        if (active && verificationFailed) {
          setPaymentNotice(
            "We couldn’t verify the latest Stripe status. Use Refresh payment status to try again."
          )
        } else if (active && returnedFromStripe) {
          setPaymentNotice("Checking your Stripe payment confirmation...")
        }

        const latestBookings = pendingStripePayments.length
          ? await fetchCustomerBookings()
          : result
        return { bookings: latestBookings, verificationFailed }
      })
      .then(({ bookings: result, verificationFailed }) => {
        if (!active) return
        setBookings(result)
        setError(null)
        if (
          returnedFromStripe &&
          result.some(
            (booking) =>
              booking.id === returnedBookingId &&
              booking.payment.status === "paid"
          )
        ) {
          setPaymentNotice("Stripe payment confirmed successfully.")
        } else if (returnedFromStripe && !verificationFailed) {
          setPaymentNotice(
            "Payment status is still processing. Refresh in a moment."
          )
        }
      })
      .catch((requestError: unknown) => {
        if (!active) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load your bookings"
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleVerifyPayment(bookingId: string) {
    setWorkingBookingId(bookingId)
    setPaymentNotice(null)
    try {
      const result = await verifyCustomerStripePayment(bookingId)
      setPaymentNotice(
        result.paymentConfirmed
          ? "Stripe payment confirmed successfully."
          : "Payment is still processing. Refresh in a moment."
      )
      await loadBookings(false)
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not verify Stripe payment"
      setPaymentNotice(message)
      toast.error(message)
    } finally {
      setWorkingBookingId(null)
    }
  }

  async function handleOnlinePayment(
    bookingId: string,
    method: "stripe" | "sslcommerz"
  ) {
    setWorkingBookingId(bookingId)
    try {
      const result = await requestCustomerBookingPayment(bookingId, method)
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
      }
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not start payment"
      )
    } finally {
      setWorkingBookingId(null)
    }
  }

  async function handleConfirmCancel() {
    if (!bookingToCancel) return
    setIsCancelling(true)
    try {
      const updated = await cancelCustomerBooking(
        bookingToCancel.id,
        cancelReason
      )
      setBookings((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      )
      toast.success("Booking request cancelled.")
      setBookingToCancel(null)
      setCancelReason("")
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not cancel this booking"
      )
    } finally {
      setIsCancelling(false)
    }
  }

  const stats = useMemo(() => {
    let active = 0
    let completed = 0
    let due = 0
    for (const b of bookings) {
      if (
        ["requested", "confirmed", "preparing", "in_progress"].includes(
          b.status
        )
      ) {
        active += 1
      }
      if (b.status === "completed") {
        completed += 1
        if (
          b.payment.status === "due" ||
          b.payment.status === "manual_pending" ||
          b.payment.status === "failed"
        ) {
          due += 1
        }
      }
    }
    return { total: bookings.length, active, completed, due }
  }, [bookings])

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings.filter((item) => {
      if (tab === "active") {
        if (
          !["requested", "confirmed", "preparing", "in_progress"].includes(
            item.status
          )
        ) {
          return false
        }
      } else if (tab === "completed" && item.status !== "completed") {
        return false
      } else if (
        tab === "due" &&
        !(
          item.status === "completed" &&
          (item.payment.status === "due" ||
            item.payment.status === "manual_pending" ||
            item.payment.status === "failed")
        )
      ) {
        return false
      } else if (tab === "cancelled" && item.status !== "cancelled") {
        return false
      }

      if (!q) return true
      return (
        item.package.name.toLowerCase().includes(q) ||
        item.package.category.toLowerCase().includes(q) ||
        item.eventLocation.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    })
  }, [bookings, search, tab])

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
              <CalendarDays
                className="size-3.5 text-[var(--feastora-accent-bright)]"
                aria-hidden="true"
              />
              Customer space · Track &amp; pay securely
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              My{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                bookings
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Follow every celebration from request to serving, and settle
              completed events securely via Stripe or SSLCommerz with automatic
              server-side verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadBookings(false)}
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

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-[#f3c9c2] bg-[#fff5f2] p-5 text-sm text-[#b43e2d] sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-center gap-2.5 font-medium">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => void loadBookings(true)}
            className="font-bold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {paymentNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#bcebe2] bg-[#eefbf8] px-4 py-3 text-xs font-semibold text-[#0f6457]"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            {paymentNotice}
          </span>
          <button
            type="button"
            onClick={() => setPaymentNotice(null)}
            aria-label="Dismiss notice"
            className="rounded-full p-1 hover:bg-white/60"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {isLoading ? (
        <BookingsSkeleton />
      ) : error ? null : bookings.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#17263a_0%,#101827_100%)] p-5 text-white shadow-[0_14px_34px_rgba(16,24,39,0.2)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.26),transparent_68%)]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white/70">
                    Total bookings
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold tabular-nums">
                    {stats.total}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7ef0dd]">
                  <CalendarDays className="size-5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Upcoming
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.active}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf2fd] text-[#2f52a3]">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Completed
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.completed}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Payment due
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.due}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0ed] text-[#b43e2d]">
                  <Wallet className="size-5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-[22px] border border-[var(--feastora-border)] bg-white p-4 shadow-[0_8px_24px_rgba(16,24,39,0.035)] xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--feastora-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search package, venue, or booking ID..."
                aria-label="Search bookings"
                className="h-10 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-9 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-[var(--feastora-muted)]"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div
              role="tablist"
              aria-label="Filter bookings"
              className="flex flex-wrap gap-1.5"
            >
              {FILTER_TABS.map((item) => {
                const active = tab === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.value)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                      active
                        ? "bg-[var(--feastora-night)] text-white shadow-sm"
                        : "border border-[var(--feastora-border)] bg-[var(--feastora-paper)] text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                    )}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          {filteredBookings.length ? (
            <div className="space-y-5">
              {filteredBookings.map((booking, index) => (
                <BookingCard
                  key={booking.id}
                  index={index}
                  booking={booking}
                  isWorking={workingBookingId === booking.id}
                  onOnlinePayment={handleOnlinePayment}
                  onVerifyPayment={handleVerifyPayment}
                  onRequestCancel={(item) => {
                    setCancelReason("")
                    setBookingToCancel(item)
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-[var(--feastora-border)] bg-white px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                No bookings match your current filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setTab("all")
                  setSearch("")
                }}
                className="mt-3 rounded-full bg-[var(--feastora-night)] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Show all bookings
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-[26px] border border-dashed border-[var(--feastora-border)] bg-white px-6 py-16 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
            <CalendarDays className="size-7" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
            No bookings yet
          </h2>
          <p className="mt-2 text-sm text-[var(--feastora-muted)]">
            Choose a catering package to start planning your next gathering.
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-bold text-[var(--feastora-night)] shadow-[0_10px_24px_rgba(255,107,87,0.28)]"
          >
            Explore packages
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      <Dialog
        open={Boolean(bookingToCancel)}
        onOpenChange={(open) => {
          if (!open && !isCancelling) setBookingToCancel(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {bookingToCancel && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl font-semibold">
                  Cancel booking request?
                </DialogTitle>
                <DialogDescription className="text-xs">
                  This cancels your pending request for{" "}
                  <strong>{bookingToCancel.package.name}</strong>.
                </DialogDescription>
              </DialogHeader>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                  Reason (optional)
                </span>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  placeholder="Let the caterer know why you are cancelling..."
                  className="w-full resize-none rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[var(--feastora-accent)]"
                />
              </label>
              <DialogFooter>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => setBookingToCancel(null)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
                >
                  Keep booking
                </button>
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => void handleConfirmCancel()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#dc2626] px-5 text-xs font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
                >
                  {isCancelling && (
                    <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Cancel request
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  )
}

function BookingCard({
  booking,
  index,
  isWorking,
  onOnlinePayment,
  onVerifyPayment,
  onRequestCancel,
}: {
  booking: CateringBooking
  index: number
  isWorking: boolean
  onOnlinePayment: (bookingId: string, method: "stripe" | "sslcommerz") => void
  onVerifyPayment: (bookingId: string) => void
  onRequestCancel: (booking: CateringBooking) => void
}) {
  const prefersReducedMotion = useReducedMotion()
  const currentStep = progressStatuses.indexOf(booking.status)
  const isCancelled = booking.status === "cancelled"
  const statusMeta =
    BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.requested
  const amountBdt = Math.round(booking.totalAmountInPaisa / 100)
  const progressPct =
    currentStep >= 0
      ? Math.round((currentStep / (progressStatuses.length - 1)) * 100)
      : 0

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.36,
        delay: prefersReducedMotion ? 0 : index * 0.04,
      }}
      className="overflow-hidden rounded-[24px] border border-[var(--feastora-border)] bg-white shadow-[0_12px_36px_rgba(16,24,39,0.045)] transition-shadow hover:shadow-[0_18px_44px_rgba(16,24,39,0.08)]"
    >
      <div className="flex flex-col gap-4 border-b border-[var(--feastora-border)] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--feastora-accent-tint)] px-3 py-1 text-[10px] font-bold tracking-wide text-[var(--feastora-accent-deep)] uppercase">
              {booking.package.category}
            </span>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-[10px] font-bold",
                statusMeta.pillClass
              )}
            >
              {statusLabels[booking.status]}
            </span>
            <span className="font-mono text-[10px] font-semibold text-[var(--feastora-muted)]">
              #{booking.id.slice(-8).toUpperCase()}
            </span>
          </div>
          <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
            {booking.package.name}
          </h2>
        </div>

        <div className="flex flex-col items-start gap-2.5 sm:items-end">
          <div className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-3 sm:min-w-44 sm:text-right">
            <p className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
              Total estimate
            </p>
            <p className="mt-1 font-serif text-2xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
              {formatBdt(amountBdt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {booking.status === "requested" && (
              <button
                type="button"
                onClick={() => onRequestCancel(booking)}
                className="inline-flex items-center gap-1 rounded-full border border-[#fecaca] bg-[#fef2f2] px-3 py-1.5 text-xs font-semibold text-[#b91c1c] transition hover:bg-[#fee2e2]"
              >
                <X className="size-3.5" aria-hidden="true" />
                Cancel
              </button>
            )}
            <Link
              href={`/dashboard/customer/bookings/${encodeURIComponent(booking.id)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-accent-deep)]"
            >
              View details
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-5">
          <div className="grid gap-3 text-xs font-medium text-[var(--feastora-ink-soft)] sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/65 p-3">
              <CalendarDays
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              <span className="truncate">{formatDate(booking.eventDate)}</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/65 p-3">
              <UsersRound
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              <span>{booking.guestCount} guests</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/65 p-3">
              <MapPin
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              <span className="truncate">{booking.eventLocation}</span>
            </div>
          </div>

          {isCancelled ? (
            <div className="rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs leading-5 text-[#991b1b]">
              This booking was cancelled. Reach out to the caterer if you have
              any questions.
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/50 p-4">
              <div className="mb-3 flex items-center justify-between text-[11px]">
                <span className="font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
                  Event progress
                </span>
                <span className="font-bold text-[var(--feastora-accent-deep)] tabular-nums">
                  {progressPct}%
                </span>
              </div>
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--feastora-border)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.7 }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-mint)]"
                />
              </div>
              <ol
                aria-label="Event progress steps"
                className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5"
              >
                {progressStatuses.map((status, stepIndex) => {
                  const isDone = stepIndex < currentStep
                  const isCurrent = stepIndex === currentStep
                  return (
                    <li
                      key={status}
                      className={cn(
                        "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[10px] font-semibold",
                        isCurrent
                          ? "bg-[var(--feastora-night)] text-white"
                          : isDone
                            ? "bg-[#e4f7f3] text-[#0f6457]"
                            : "bg-white text-[var(--feastora-muted)]"
                      )}
                    >
                      {isDone ? (
                        <Check className="size-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <span
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            isCurrent
                              ? "bg-[var(--feastora-accent)]"
                              : "bg-[#cbd5e1]"
                          )}
                        />
                      )}
                      <span className="truncate">{statusLabels[status]}</span>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}

          {booking.notes && (
            <div className="rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/60 p-3.5 text-xs leading-5 text-[var(--feastora-muted)]">
              <span className="font-bold text-[var(--feastora-ink-soft)]">
                Your note:{" "}
              </span>
              {booking.notes}
            </div>
          )}
        </div>

        <PaymentPanel
          booking={booking}
          isWorking={isWorking}
          onOnlinePayment={onOnlinePayment}
          onVerifyPayment={onVerifyPayment}
        />
      </div>
    </motion.article>
  )
}

function PaymentPanel({
  booking,
  isWorking,
  onOnlinePayment,
  onVerifyPayment,
}: {
  booking: CateringBooking
  isWorking: boolean
  onOnlinePayment: (bookingId: string, method: "stripe" | "sslcommerz") => void
  onVerifyPayment: (bookingId: string) => void
}) {
  const { status, method, manualDetails } = booking.payment

  return (
    <aside className="h-fit rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/75 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--feastora-ink)]">
          <CircleDollarSign
            className="size-4 text-[var(--feastora-accent-deep)]"
            aria-hidden="true"
          />
          Payment center
        </p>
        {status === "paid" && (
          <span className="rounded-full bg-[#e4f7f3] px-2.5 py-0.5 text-[10px] font-bold text-[#0f6457]">
            Paid
          </span>
        )}
      </div>

      {status === "paid" ? (
        <div className="mt-3 space-y-2 rounded-xl border border-[#bcebe2] bg-[#eefbf8] p-3.5 text-xs text-[#0f6457]">
          <p className="flex items-center gap-2 font-bold">
            <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
            Paid via {method ? paymentMethodLabel[method] : "verified method"}
          </p>
          {booking.payment.paidAt && (
            <p className="text-[11px] opacity-80">
              Confirmed {formatShortDate(booking.payment.paidAt)}
            </p>
          )}
          {manualDetails?.transactionId && (
            <p className="font-mono text-[11px]">
              Ref: {manualDetails.transactionId}
            </p>
          )}
        </div>
      ) : status === "not_due" ? (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-white p-3.5 text-xs leading-5 text-[var(--feastora-muted)]">
          <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Payment unlocks automatically once the caterer marks this event
          complete.
        </p>
      ) : status === "manual_pending" ? (
        <div className="mt-3 space-y-3 rounded-xl border border-[#f5d5a6] bg-[#fff9ef] p-3.5 text-xs text-[#6e460d]">
          <p className="flex items-center gap-1.5 font-bold">
            <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
            Verified online payment required
          </p>
          <p className="text-[11px] leading-5 opacity-90">
            Manual confirmation is disabled. Complete verified payment via
            Stripe or SSLCommerz to mark this booking as Paid.
          </p>
          {manualDetails && (
            <dl className="space-y-1 border-t border-[#f0dfc2] pt-2 text-[11px]">
              <div className="flex justify-between gap-2">
                <dt className="opacity-75">Channel</dt>
                <dd className="font-semibold">
                  {MANUAL_CHANNEL_LABELS[manualDetails.channel] ??
                    manualDetails.channel}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="opacity-75">Sender</dt>
                <dd className="truncate font-semibold">
                  {manualDetails.senderName}
                </dd>
              </div>
              {manualDetails.transactionId && (
                <div className="flex justify-between gap-2">
                  <dt className="opacity-75">TrxID</dt>
                  <dd className="truncate font-mono font-semibold">
                    {manualDetails.transactionId}
                  </dd>
                </div>
              )}
            </dl>
          )}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={isWorking}
              onClick={() => onOnlinePayment(booking.id, "stripe")}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--feastora-night)] px-4 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] disabled:opacity-50"
            >
              <CreditCard className="size-3.5 text-[#7ef0dd]" aria-hidden="true" />
              Pay with Stripe
            </button>
            <button
              type="button"
              disabled={isWorking}
              onClick={() => onOnlinePayment(booking.id, "sslcommerz")}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-xs font-bold text-[var(--feastora-ink)] transition hover:border-[#3bcbb5] disabled:opacity-50"
            >
              <Globe className="size-3.5 text-[#1ca992]" aria-hidden="true" />
              Pay with SSLCommerz
            </button>
          </div>
        </div>
      ) : status === "checkout_pending" ? (
        <div className="mt-3 space-y-3 rounded-xl border border-[#c7daf9] bg-[#edf2fd] p-3.5">
          <p className="text-xs leading-5 text-[#2f52a3]">
            Complete your checkout with{" "}
            <strong>
              {method ? paymentMethodLabel[method] : "your provider"}
            </strong>
            .
          </p>
          {booking.payment.checkoutUrl && (
            <a
              href={booking.payment.checkoutUrl}
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[var(--feastora-night)] px-4 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)]"
            >
              Continue checkout
            </a>
          )}
          <button
            type="button"
            disabled={isWorking}
            onClick={() =>
              method === "stripe"
                ? onVerifyPayment(booking.id)
                : window.location.reload()
            }
            className="block w-full text-center text-xs font-bold text-[#2f52a3] underline underline-offset-4 disabled:opacity-50"
          >
            Refresh payment status
          </button>
        </div>
      ) : booking.status === "completed" ? (
        <div className="mt-3.5 space-y-2.5">
          {status === "failed" && (
            <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[11px] font-medium text-[#b91c1c]">
              Your last payment attempt failed. Please try again via Stripe or
              SSLCommerz.
            </p>
          )}
          <p className="text-[11px] font-medium text-[var(--feastora-muted)]">
            Choose a secure payment method to settle this event:
          </p>
          <button
            type="button"
            disabled={isWorking}
            onClick={() => onOnlinePayment(booking.id, "stripe")}
            className="flex h-11 w-full items-center justify-between gap-2 rounded-xl bg-[linear-gradient(120deg,#17263a_0%,#101827_100%)] px-4 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              {isWorking ? (
                <LoaderCircle
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <CreditCard className="size-4 text-[#7ef0dd]" aria-hidden="true" />
              )}
              Pay with Stripe
            </span>
            <span className="text-[10px] font-medium text-white/60">Card</span>
          </button>

          <button
            type="button"
            disabled={isWorking}
            onClick={() => onOnlinePayment(booking.id, "sslcommerz")}
            className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-xs font-bold text-[var(--feastora-ink)] transition hover:border-[#3bcbb5] hover:bg-[#f2fbf9] disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <Globe className="size-4 text-[#1ca992]" aria-hidden="true" />
              Pay with SSLCommerz
            </span>
            <span className="text-[10px] font-medium text-[var(--feastora-muted)]">
              BDT
            </span>
          </button>

          <p className="flex items-start gap-1.5 rounded-xl bg-white/80 px-3 py-2 text-[11px] leading-4 text-[var(--feastora-muted)]">
            <ShieldCheck
              className="mt-0.5 size-3.5 shrink-0 text-[#0f6457]"
              aria-hidden="true"
            />
            Verified server-side after checkout. Payments are never marked paid
            manually.
          </p>
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-white p-3.5 text-xs leading-5 text-[var(--feastora-muted)]">
          Payment options will unlock when your caterer marks the event
          complete.
        </p>
      )}
    </aside>
  )
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}
