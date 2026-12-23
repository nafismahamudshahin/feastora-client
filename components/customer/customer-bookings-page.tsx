"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  LoaderCircle,
  MapPin,
  RefreshCw,
  UsersRound,
} from "lucide-react"
import { toast } from "sonner"

import {
  fetchCustomerBookings,
  requestCustomerBookingPayment,
  verifyCustomerStripePayment,
} from "@/lib/customer/bookings-api"
import type {
  BookingPaymentMethod,
  BookingStatus,
  CateringBooking,
} from "@/lib/shared/booking-types"

const progressStatuses: BookingStatus[] = [
  "requested",
  "confirmed",
  "preparing",
  "in_progress",
  "completed",
]

const statusLabels: Record<BookingStatus, string> = {
  requested: "Request sent",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_progress: "Event in progress",
  completed: "Event complete",
  cancelled: "Cancelled",
}

export function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null)
  const [workingBookingId, setWorkingBookingId] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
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
          setPaymentNotice("Stripe payment confirmed.")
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
          ? "Stripe payment confirmed."
          : "Payment is still processing. Refresh in a moment."
      )
      await loadBookings()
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

  async function handlePayment(
    bookingId: string,
    method: BookingPaymentMethod
  ) {
    setWorkingBookingId(bookingId)
    try {
      const result = await requestCustomerBookingPayment(bookingId, method)
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl)
        return
      }

      toast.success("Manual payment request sent to the caterer.")
      await loadBookings()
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

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="relative isolate overflow-hidden rounded-[24px] bg-[var(--feastora-night)] px-6 py-7 text-white shadow-[0_20px_60px_rgba(16,24,39,0.12)] sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.2),transparent_68%)]"
        />
        <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
          CUSTOMER DASHBOARD
        </p>
        <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              My bookings
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Follow each event from request to completion. Payment becomes
              available once the event is complete.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={isLoading}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadBookings()}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}
      {paymentNotice && (
        <p
          role="status"
          className="rounded-xl border border-[var(--feastora-border)] bg-white px-4 py-3 text-sm text-[var(--feastora-ink-soft)]"
        >
          {paymentNotice}
        </p>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-48 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
        >
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Loading your bookings...
        </div>
      ) : error ? null : bookings.length ? (
        <div className="space-y-5">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isWorking={workingBookingId === booking.id}
              onPayment={handlePayment}
              onVerifyPayment={handleVerifyPayment}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[var(--feastora-border)] bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
            <CalendarDays className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
            No bookings yet
          </h2>
          <p className="mt-2 text-sm text-[var(--feastora-muted)]">
            Choose a package to start planning your event.
          </p>
          <Link
            href="/packages"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-5 py-3 text-sm font-semibold text-[var(--feastora-night)]"
          >
            Explore packages
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  )
}

function BookingCard({
  booking,
  isWorking,
  onPayment,
  onVerifyPayment,
}: {
  booking: CateringBooking
  isWorking: boolean
  onPayment: (bookingId: string, method: BookingPaymentMethod) => void
  onVerifyPayment: (bookingId: string) => void
}) {
  const currentStep = progressStatuses.indexOf(booking.status)
  const isCancelled = booking.status === "cancelled"
  const amount = new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
  }).format(booking.totalAmountInPaisa / 100)

  return (
    <article className="overflow-hidden rounded-3xl border border-[var(--feastora-border)] bg-white shadow-[0_12px_36px_rgba(16,24,39,0.05)]">
      <div className="flex flex-col gap-5 border-b border-[var(--feastora-border)] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[var(--feastora-accent-tint)] px-3 py-1 text-[10px] font-bold tracking-wide text-[var(--feastora-accent-deep)] uppercase">
              {booking.package.category}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                isCancelled
                  ? "bg-red-50 text-red-700"
                  : booking.status === "completed"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-sky-50 text-sky-700"
              }`}
            >
              {statusLabels[booking.status]}
            </span>
          </div>
          <h2 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-3xl">
            {booking.package.name}
          </h2>
          <p className="mt-1 text-xs text-[var(--feastora-muted)]">
            Booking #{booking.id.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className="rounded-2xl bg-[#fffaf0] px-4 py-3 sm:min-w-44 sm:text-right">
          <p className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
            Estimated total
          </p>
          <p className="mt-1 text-xl font-semibold text-[var(--feastora-ink)]">
            {amount}
          </p>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="grid gap-3 text-sm text-[var(--feastora-ink-soft)] sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <CalendarDays
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              {formatDate(booking.eventDate)}
            </p>
            <p className="flex items-center gap-2">
              <UsersRound
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              {booking.guestCount} guests
            </p>
            <p className="flex items-center gap-2">
              <MapPin
                className="size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                aria-hidden="true"
              />
              <span className="truncate">{booking.eventLocation}</span>
            </p>
          </div>

          {isCancelled ? (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              This booking was cancelled. Contact the caterer if you need more
              information.
            </p>
          ) : (
            <ol
              aria-label="Event progress"
              className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5"
            >
              {progressStatuses.map((status, index) => {
                const isComplete = index < currentStep
                const isCurrent = index === currentStep

                return (
                  <li
                    key={status}
                    className={`rounded-xl border p-3 ${
                      isCurrent
                        ? "border-[var(--feastora-accent)] bg-[var(--feastora-accent-tint)]"
                        : isComplete
                          ? "border-emerald-200 bg-emerald-50"
                          : "border-[var(--feastora-border)] bg-[var(--feastora-paper)]"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {isComplete ? (
                        <Check
                          className="size-3.5 text-emerald-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <span
                          className={`size-2 rounded-full ${
                            isCurrent
                              ? "bg-[var(--feastora-accent-deep)]"
                              : "bg-[#cbd5df]"
                          }`}
                        />
                      )}
                      <span className="text-[10px] font-semibold text-[var(--feastora-ink-soft)]">
                        {statusLabels[status]}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ol>
          )}

          {booking.notes && (
            <p className="mt-5 rounded-xl bg-[var(--feastora-paper)] p-4 text-sm leading-6 text-[var(--feastora-muted)]">
              <span className="font-semibold text-[var(--feastora-ink-soft)]">
                Your note:{" "}
              </span>
              {booking.notes}
            </p>
          )}
        </div>

        <PaymentPanel
          booking={booking}
          isWorking={isWorking}
          onPayment={onPayment}
          onVerifyPayment={onVerifyPayment}
        />
      </div>
    </article>
  )
}

function PaymentPanel({
  booking,
  isWorking,
  onPayment,
  onVerifyPayment,
}: {
  booking: CateringBooking
  isWorking: boolean
  onPayment: (bookingId: string, method: BookingPaymentMethod) => void
  onVerifyPayment: (bookingId: string) => void
}) {
  const { status, method } = booking.payment

  return (
    <aside className="h-fit rounded-2xl border border-[#eee5d7] bg-[#fffaf0] p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-[var(--feastora-ink)]">
        <CircleDollarSign
          className="size-4 text-[var(--feastora-accent-deep)]"
          aria-hidden="true"
        />
        Payment
      </p>
      {status === "paid" ? (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Check className="size-4" aria-hidden="true" />
          Paid{method ? ` via ${paymentMethodLabel[method]}` : ""}
        </p>
      ) : status === "not_due" ? (
        <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[var(--feastora-muted)]">
          <Clock3 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Payment is not due until the event is complete.
        </p>
      ) : status === "manual_pending" ? (
        <p className="mt-3 text-xs leading-5 text-[var(--feastora-muted)]">
          Manual payment request sent. The caterer will confirm it after
          receiving payment.
        </p>
      ) : status === "checkout_pending" ? (
        <div className="mt-3">
          <p className="text-xs leading-5 text-[var(--feastora-muted)]">
            Complete checkout with{" "}
            {method ? paymentMethodLabel[method] : "your provider"}.
          </p>
          {booking.payment.checkoutUrl && (
            <a
              href={booking.payment.checkoutUrl}
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white"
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
            className="mt-3 block text-xs font-semibold text-[var(--feastora-accent-deep)] underline underline-offset-4 disabled:opacity-50"
          >
            Refresh payment status
          </button>
        </div>
      ) : booking.status === "completed" ? (
        <div className="mt-4 space-y-2">
          {(["stripe", "sslcommerz", "manual"] as const).map(
            (paymentMethod) => (
              <button
                key={paymentMethod}
                type="button"
                disabled={isWorking}
                onClick={() => onPayment(booking.id, paymentMethod)}
                className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  paymentMethod === "stripe"
                    ? "bg-[var(--feastora-night)] text-white hover:bg-[var(--feastora-deep)]"
                    : "border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink)] hover:border-[var(--feastora-accent)]"
                }`}
              >
                {isWorking && (
                  <LoaderCircle
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {paymentMethod === "manual"
                  ? "Request manual payment"
                  : `Pay with ${paymentMethodLabel[paymentMethod]}`}
              </button>
            )
          )}
        </div>
      ) : (
        <p className="mt-3 text-xs leading-5 text-[var(--feastora-muted)]">
          Payment options will appear when the caterer marks the event complete.
        </p>
      )}
    </aside>
  )
}

const paymentMethodLabel: Record<BookingPaymentMethod, string> = {
  stripe: "Stripe",
  sslcommerz: "SSLCommerz",
  manual: "manual payment",
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}
