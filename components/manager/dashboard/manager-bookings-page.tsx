"use client"

import { useCallback, useEffect, useState } from "react"
import {
  CalendarDays,
  Check,
  CircleDollarSign,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  UsersRound,
} from "lucide-react"
import { toast } from "sonner"

import { MANUAL_CHANNEL_LABELS } from "@/components/customer/manual-payment-modal"
import {
  fetchManagerBookings,
  updateManagerBookingStatus,
  updateManagerManualPayment,
} from "@/lib/manager/bookings-api"
import type { BookingStatus, CateringBooking } from "@/lib/shared/booking-types"

const nextStatuses: Partial<Record<BookingStatus, BookingStatus[]>> = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
}

const bookingStatusLabel: Record<BookingStatus, string> = {
  requested: "Request sent",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_progress: "Event in progress",
  completed: "Event complete",
  cancelled: "Cancelled",
}

export function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [workingBookingId, setWorkingBookingId] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    try {
      setBookings(await fetchManagerBookings())
      setError(null)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load booking requests"
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchManagerBookings()
      .then((result) => {
        if (!active) return
        setBookings(result)
        setError(null)
      })
      .catch((requestError: unknown) => {
        if (!active) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load booking requests"
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function changeStatus(bookingId: string, status: BookingStatus) {
    setWorkingBookingId(bookingId)
    try {
      const updatedBooking = await updateManagerBookingStatus(bookingId, status)
      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId ? updatedBooking : booking
        )
      )
      toast.success(`Booking updated: ${bookingStatusLabel[status]}.`)
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update booking progress"
      )
    } finally {
      setWorkingBookingId(null)
    }
  }

  async function reviewManualPayment(
    bookingId: string,
    action: "confirm" | "reject"
  ) {
    setWorkingBookingId(bookingId)
    try {
      const updatedBooking = await updateManagerManualPayment(bookingId, action)
      setBookings((current) =>
        current.map((booking) =>
          booking.id === bookingId ? updatedBooking : booking
        )
      )
      toast.success(
        action === "confirm"
          ? "Manual payment marked as paid."
          : "Manual payment request declined."
      )
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update the payment"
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
          EVENT OPERATIONS
        </p>
        <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Booking requests
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Confirm requests, update event progress, and review manual
              payments after an event is complete.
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
          className="flex items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadBookings()}
            className="shrink-0 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <div
          role="status"
          className="flex min-h-48 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
        >
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Loading booking requests...
        </div>
      ) : error ? null : bookings.length ? (
        <div className="space-y-5">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="overflow-hidden rounded-3xl border border-[var(--feastora-border)] bg-white shadow-[0_12px_36px_rgba(16,24,39,0.05)]"
            >
              <div className="flex flex-col gap-4 border-b border-[var(--feastora-border)] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--feastora-accent-tint)] px-3 py-1 text-[10px] font-bold tracking-wide text-[var(--feastora-accent-deep)] uppercase">
                      {booking.package.category}
                    </span>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-[10px] font-semibold text-sky-700">
                      {bookingStatusLabel[booking.status]}
                    </span>
                  </div>
                  <h2 className="mt-3 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
                    {booking.package.name}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--feastora-muted)]">
                    Request #{booking.id.slice(-8).toUpperCase()}
                  </p>
                </div>
                <p className="rounded-xl bg-[#fffaf0] px-4 py-3 text-lg font-semibold text-[var(--feastora-ink)]">
                  {formatAmount(booking.totalAmountInPaisa)}
                </p>
              </div>

              <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div>
                  <div className="grid gap-3 text-sm text-[var(--feastora-ink-soft)] sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <CalendarDays
                        className="size-4 text-[var(--feastora-accent-deep)]"
                        aria-hidden="true"
                      />
                      {formatDate(booking.eventDate)}
                    </p>
                    <p className="flex items-center gap-2">
                      <UsersRound
                        className="size-4 text-[var(--feastora-accent-deep)]"
                        aria-hidden="true"
                      />
                      {booking.guestCount} guests
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin
                        className="size-4 text-[var(--feastora-accent-deep)]"
                        aria-hidden="true"
                      />
                      {booking.eventLocation}
                    </p>
                    <a
                      href={`tel:${booking.customer.phoneNumber}`}
                      className="flex items-center gap-2 text-[var(--feastora-accent-deep)] hover:underline"
                    >
                      <Phone className="size-4" aria-hidden="true" />
                      {booking.customer.name} · {booking.customer.phoneNumber}
                    </a>
                  </div>
                  {booking.notes && (
                    <p className="mt-4 rounded-xl bg-[var(--feastora-paper)] p-4 text-sm leading-6 text-[var(--feastora-muted)]">
                      <span className="font-semibold text-[var(--feastora-ink-soft)]">
                        Customer note:{" "}
                      </span>
                      {booking.notes}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-[var(--feastora-muted)]">
                    {booking.customer.email}
                  </p>
                  <BookingProgress booking={booking} />
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#eee5d7] bg-[#fffaf0] p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[var(--feastora-ink)]">
                      <CircleDollarSign
                        className="size-4 text-[var(--feastora-accent-deep)]"
                        aria-hidden="true"
                      />
                      Payment
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[var(--feastora-muted)]">
                      {getPaymentDescription(booking)}
                    </p>
                    {booking.payment.manualDetails && (
                      <dl className="mt-3 space-y-1 rounded-xl border border-[#f0dfc2] bg-white p-3 text-[11px] text-[var(--feastora-ink-soft)]">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--feastora-muted)]">Channel</dt>
                          <dd className="font-semibold">
                            {MANUAL_CHANNEL_LABELS[
                              booking.payment.manualDetails.channel
                            ] ?? booking.payment.manualDetails.channel}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[var(--feastora-muted)]">Sender</dt>
                          <dd className="truncate font-semibold">
                            {booking.payment.manualDetails.senderName}
                          </dd>
                        </div>
                        {booking.payment.manualDetails.senderNumber && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-[var(--feastora-muted)]">Number</dt>
                            <dd className="font-mono font-semibold">
                              {booking.payment.manualDetails.senderNumber}
                            </dd>
                          </div>
                        )}
                        {booking.payment.manualDetails.transactionId && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-[var(--feastora-muted)]">TrxID</dt>
                            <dd className="truncate font-mono font-semibold">
                              {booking.payment.manualDetails.transactionId}
                            </dd>
                          </div>
                        )}
                        {booking.payment.manualDetails.note && (
                          <p className="border-t border-[#f0dfc2] pt-1.5 text-[11px] text-[var(--feastora-muted)]">
                            {booking.payment.manualDetails.note}
                          </p>
                        )}
                      </dl>
                    )}
                    {booking.payment.status === "manual_pending" && (
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={workingBookingId === booking.id}
                          onClick={() =>
                            void reviewManualPayment(booking.id, "confirm")
                          }
                          className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                          Confirm paid
                        </button>
                        <button
                          type="button"
                          disabled={workingBookingId === booking.id}
                          onClick={() =>
                            void reviewManualPayment(booking.id, "reject")
                          }
                          className="min-h-9 rounded-lg border border-[var(--feastora-border)] bg-white px-3 text-xs font-semibold text-[var(--feastora-ink)] disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>

                  {(nextStatuses[booking.status]?.length ?? 0) > 0 && (
                    <label className="block text-xs font-semibold text-[var(--feastora-ink-soft)]">
                      Update event progress
                      <select
                        defaultValue=""
                        disabled={workingBookingId === booking.id}
                        onChange={(event) => {
                          const nextStatus = event.target.value
                          if (isBookingStatus(nextStatus)) {
                            void changeStatus(booking.id, nextStatus)
                            event.target.value = ""
                          }
                        }}
                        className="mt-2 h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 text-sm text-[var(--feastora-ink)] outline-none focus:border-[var(--feastora-accent-deep)] disabled:opacity-50"
                      >
                        <option value="" disabled>
                          Choose next status
                        </option>
                        {nextStatuses[booking.status]?.map((status) => (
                          <option key={status} value={status}>
                            {bookingStatusLabel[status]}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {workingBookingId === booking.id && (
                    <p className="flex items-center gap-2 text-xs text-[var(--feastora-muted)]">
                      <LoaderCircle
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                      Updating booking...
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[var(--feastora-border)] bg-white px-6 py-14 text-center">
          <CalendarDays
            className="mx-auto size-8 text-[var(--feastora-accent-deep)]"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
            No booking requests yet
          </h2>
          <p className="mt-2 text-sm text-[var(--feastora-muted)]">
            Customer requests for your packages will appear here.
          </p>
        </div>
      )}
    </div>
  )
}

function BookingProgress({ booking }: { booking: CateringBooking }) {
  return (
    <ol className="mt-5 flex flex-wrap gap-2" aria-label="Booking progress">
      {booking.statusHistory.map((entry, index) => (
        <li
          key={`${entry.status}-${entry.at}-${index}`}
          className="rounded-lg bg-[var(--feastora-paper)] px-3 py-2 text-[10px] text-[var(--feastora-ink-soft)]"
        >
          <span className="font-semibold">
            {bookingStatusLabel[entry.status]}
          </span>
          <span className="ml-1.5 text-[var(--feastora-muted)]">
            {formatDate(entry.at)}
          </span>
        </li>
      ))}
    </ol>
  )
}

function getPaymentDescription(booking: CateringBooking) {
  if (booking.payment.status === "paid") return "Paid"
  if (booking.payment.status === "manual_pending") {
    return "Customer requested manual payment confirmation."
  }
  if (booking.payment.status === "checkout_pending") {
    return `Customer is completing checkout with ${booking.payment.method ?? "an online provider"}.`
  }
  if (booking.payment.status === "due") {
    return "Payment is due. The customer can choose Stripe, SSLCommerz, or manual payment."
  }
  return "Payment becomes due when the event is marked complete."
}

function isBookingStatus(value: string): value is BookingStatus {
  return [
    "requested",
    "confirmed",
    "preparing",
    "in_progress",
    "completed",
    "cancelled",
  ].includes(value)
}

function formatAmount(amountInPaisa: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
  }).format(amountInPaisa / 100)
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}
