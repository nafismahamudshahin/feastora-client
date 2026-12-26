"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Globe,
  LoaderCircle,
  MapPin,
  MessageSquareText,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  UsersRound,
  UtensilsCrossed,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatShortDate,
} from "@/components/admin/overview/format"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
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
  fetchCustomerBooking,
  requestCustomerBookingPayment,
  verifyCustomerStripePayment,
} from "@/lib/customer/bookings-api"
import type {
  BookingPaymentMethod,
  BookingStatus,
  CateringBooking,
} from "@/lib/shared/booking-types"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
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

function formatDateTime(dateString: string) {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

function BookingDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading booking details" className="space-y-6">
      <div className="h-[190px] animate-pulse rounded-[28px] bg-[var(--feastora-night)]/18" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[112px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-[340px] animate-pulse rounded-[24px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[340px] animate-pulse rounded-[24px] border border-[var(--feastora-border)] bg-white" />
      </div>
    </div>
  )
}

export function CustomerBookingDetailsPage({
  bookingId,
}: {
  bookingId: string
}) {
  const prefersReducedMotion = useReducedMotion()
  const [booking, setBooking] = useState<CateringBooking | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isWorking, setIsWorking] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState("")
  const [isCancelling, setIsCancelling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchCustomerBooking(bookingId, controller.signal)
      .then((data) => {
        setBooking(data)
        setError(null)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load this booking"
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [bookingId])

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      const updated = await fetchCustomerBooking(bookingId)
      setBooking(updated)
      setError(null)
    } catch (requestError: unknown) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not refresh booking details"
      setError(message)
      toast.error(message)
    } finally {
      setIsRefreshing(false)
    }
  }, [bookingId])

  const handleRetry = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await fetchCustomerBooking(bookingId)
      setBooking(data)
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load this booking"
      )
    } finally {
      setIsLoading(false)
    }
  }, [bookingId])

  async function handleOnlinePayment(method: "stripe" | "sslcommerz") {
    if (!booking) return
    setIsWorking(true)
    try {
      const result = await requestCustomerBookingPayment(booking.id, method)
      if (!result.checkoutUrl) {
        throw new Error("The payment service did not return a checkout URL")
      }
      window.location.assign(result.checkoutUrl)
    } catch (requestError: unknown) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not start online payment"
      toast.error(message)
      setIsWorking(false)
    }
  }

  async function handleVerifyPayment() {
    if (!booking) return
    setIsWorking(true)
    try {
      const result = await verifyCustomerStripePayment(booking.id)
      setBooking(result.booking)
      if (result.paymentConfirmed) {
        toast.success("Payment verified and confirmed!")
      } else {
        toast.message("Payment is still awaiting confirmation from Stripe.")
      }
    } catch (requestError: unknown) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Could not verify payment status"
      toast.error(message)
    } finally {
      setIsWorking(false)
    }
  }

  async function handleConfirmCancel() {
    if (!booking) return
    setIsCancelling(true)
    try {
      const updated = await cancelCustomerBooking(booking.id, cancelReason)
      setBooking((current) =>
        current ? { ...updated, manager: current.manager } : updated
      )
      setCancelOpen(false)
      setCancelReason("")
      toast.success("Booking request cancelled.")
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not cancel this booking"
      )
    } finally {
      setIsCancelling(false)
    }
  }

  if (isLoading) {
    return <BookingDetailsSkeleton />
  }

  if (error && !booking) {
    return (
      <div className="space-y-6">
        <Link
          href="/dashboard/customer/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-ink-soft)] transition hover:text-[var(--feastora-accent-deep)]"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my bookings
        </Link>

        <div className="rounded-[26px] border border-[#fecaca] bg-white p-10 text-center shadow-[0_12px_36px_rgba(16,24,39,0.05)]">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#fef2f2] text-[#b91c1c]">
            <AlertCircle className="size-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
            We couldn&apos;t load this booking
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--feastora-muted)]">
            {error}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void handleRetry()}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)]"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50"
            >
              View all bookings
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!booking) return null

  const currentStep = progressStatuses.indexOf(booking.status)
  const isCancelled = booking.status === "cancelled"
  const statusMeta =
    BOOKING_STATUS_META[booking.status] ?? BOOKING_STATUS_META.requested
  const totalBdt = Math.round(booking.totalAmountInPaisa / 100)
  const progressPct =
    currentStep >= 0
      ? Math.round((currentStep / (progressStatuses.length - 1)) * 100)
      : 0
  const packageImage = getSafeProfileImageUrl(booking.package.imageUrl)
  const menuItems = Array.isArray(booking.package.menuItems)
    ? booking.package.menuItems
    : []
  const history = [...(booking.statusHistory ?? [])].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  )
  const canReview =
    booking.status === "completed" && booking.payment.status === "paid"

  return (
    <div className="space-y-6">
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
        className="relative isolate overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_82%_20%,rgba(59,203,181,0.18),transparent_42%),radial-gradient(ellipse_at_8%_0%,rgba(255,107,87,0.22),transparent_45%),linear-gradient(125deg,#101827_0%,#17263a_60%,#101827_100%)] p-6 text-white shadow-[0_22px_54px_rgba(16,24,39,0.16)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/dashboard/customer/bookings"
            className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-md transition hover:border-[var(--feastora-accent)]/50 hover:bg-white/12 hover:text-white"
          >
            <ArrowLeft
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Back to my bookings
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {booking.status === "requested" && (
              <button
                type="button"
                onClick={() => {
                  setCancelReason("")
                  setCancelOpen(true)
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ff6b57]/40 bg-[#ff6b57]/15 px-4 py-1.5 text-xs font-semibold text-[#ffb09f] transition hover:bg-[#ff6b57]/25"
              >
                <X className="size-3.5" aria-hidden="true" />
                Cancel request
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-white/14 disabled:opacity-60"
            >
              <RefreshCw
                className={cn("size-3.5", isRefreshing && "animate-spin")}
                aria-hidden="true"
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4">
            {packageImage ? (
              <div className="hidden h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/20 sm:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={packageImage}
                  alt={booking.package.name}
                  className="size-full object-cover"
                />
              </div>
            ) : (
              <span className="hidden size-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[var(--feastora-accent-bright)] sm:flex">
                <UtensilsCrossed className="size-7" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-accent-bright)] uppercase">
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
                <span className="font-mono text-[11px] font-semibold text-white/65">
                  #{booking.id.slice(-8).toUpperCase()}
                </span>
              </div>
              <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                {booking.package.name}
              </h1>
              {booking.package.description && (
                <p className="mt-2 max-w-2xl text-xs leading-5 text-white/70 sm:text-sm">
                  {booking.package.description}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-3.5 backdrop-blur-md lg:text-right">
            <p className="text-[10px] font-bold tracking-[0.14em] text-white/60 uppercase">
              Server-calculated total
            </p>
            <p className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
              {formatBdt(totalBdt)}
            </p>
            <p className="mt-1.5 text-[11px] text-white/65 tabular-nums">
              {formatBdt(booking.package.pricePerPerson)} × {booking.guestCount}{" "}
              guests
            </p>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: CircleDollarSign,
            label: "Price per person",
            value: formatBdt(booking.package.pricePerPerson),
            sub: `Minimum ${booking.package.minimumGuests} guests`,
          },
          {
            icon: UsersRound,
            label: "Guest count",
            value: `${booking.guestCount} guests`,
            sub: "Locked with this request",
          },
          {
            icon: CalendarDays,
            label: "Event date",
            value: formatShortDate(booking.eventDate),
            sub: formatDateTime(booking.eventDate),
          },
          {
            icon: MapPin,
            label: "Venue location",
            value: booking.eventLocation,
            sub: `Booked ${formatShortDate(booking.createdAt)}`,
          },
        ].map(({ icon: Icon, label, value, sub }, index) => (
          <motion.div
            key={label}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              delay: prefersReducedMotion ? 0 : index * 0.04,
            }}
            className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-4 shadow-[0_8px_28px_rgba(16,24,39,0.04)]"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                {label}
              </span>
            </div>
            <p className="mt-3 truncate text-lg font-semibold text-[var(--feastora-ink)] tabular-nums">
              {value}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[var(--feastora-muted)]">
              {sub}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-[24px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.04)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                Event progress &amp; timeline
              </h2>
              {!isCancelled && (
                <span className="rounded-full bg-[var(--feastora-paper)] px-3 py-1 text-xs font-bold text-[var(--feastora-accent-deep)] tabular-nums">
                  {progressPct}% complete
                </span>
              )}
            </div>

            {isCancelled ? (
              <div className="mt-4 rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs leading-5 text-[#991b1b]">
                This booking was cancelled. Reach out to the caterer if you have
                any questions or want to request a new date.
              </div>
            ) : (
              <div className="mt-4">
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--feastora-border)]">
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
                          "flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold",
                          isCurrent
                            ? "bg-[var(--feastora-night)] text-white"
                            : isDone
                              ? "bg-[#e4f7f3] text-[#0f6457]"
                              : "bg-[var(--feastora-paper)] text-[var(--feastora-muted)]"
                        )}
                      >
                        {isDone ? (
                          <Check
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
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

            {history.length > 0 && (
              <div className="mt-6 border-t border-[var(--feastora-border)] pt-5">
                <p className="text-[11px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                  Activity log
                </p>
                <ol className="mt-3 space-y-3">
                  {history.map((entry, idx) => (
                    <li
                      key={`${entry.status}-${entry.at}-${idx}`}
                      className="flex gap-3 text-xs"
                    >
                      <div className="flex flex-col items-center">
                        <span className="mt-1 size-2.5 rounded-full bg-[var(--feastora-accent)]" />
                        {idx < history.length - 1 && (
                          <span className="mt-1 w-px flex-1 bg-[var(--feastora-border)]" />
                        )}
                      </div>
                      <div className="pb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[var(--feastora-ink)]">
                            {statusLabels[entry.status] ?? entry.status}
                          </span>
                          <span className="text-[11px] text-[var(--feastora-muted)]">
                            {formatDateTime(entry.at)}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="mt-0.5 leading-5 text-[var(--feastora-muted)]">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          <section className="rounded-[24px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.04)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                <MessageSquareText className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                Special instructions
              </h2>
            </div>
            <p className="mt-3 rounded-2xl bg-[var(--feastora-paper)] p-4 text-sm leading-6 text-[var(--feastora-ink-soft)]">
              {booking.notes?.trim()
                ? booking.notes
                : "No special instructions were added for this booking."}
            </p>
          </section>

          <section className="rounded-[24px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.04)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <UtensilsCrossed className="size-4" aria-hidden="true" />
                </span>
                <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                  Included menu items
                </h2>
              </div>
              <span className="text-xs font-semibold text-[var(--feastora-muted)] tabular-nums">
                {menuItems.length} {menuItems.length === 1 ? "dish" : "dishes"}
              </span>
            </div>

            {menuItems.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {menuItems.map((item, idx) => {
                  const dishImage = getSafeProfileImageUrl(item.imageUrl)
                  return (
                    <article
                      key={`${item.name}-${idx}`}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55"
                    >
                      {dishImage && (
                        <div className="h-32 w-full overflow-hidden bg-[var(--feastora-paper)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={dishImage}
                            alt={item.name}
                            className="size-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[var(--feastora-accent-deep)] ring-1 ring-[var(--feastora-border)]">
                            {item.category}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--feastora-muted)] tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-serif text-lg font-semibold text-[var(--feastora-ink)]">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="mt-1 text-xs leading-5 text-[var(--feastora-muted)]">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)]/50 p-5 text-sm text-[var(--feastora-muted)]">
                Detailed menu items are not available for this booking record.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-[24px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-[var(--feastora-ink)]">
                <CircleDollarSign
                  className="size-4 text-[var(--feastora-accent-deep)]"
                  aria-hidden="true"
                />
                Payment center
              </p>
              {booking.payment.status === "paid" && (
                <span className="rounded-full bg-[#e4f7f3] px-2.5 py-0.5 text-[10px] font-bold text-[#0f6457]">
                  Paid
                </span>
              )}
            </div>

            <div className="mt-4 rounded-2xl bg-[var(--feastora-paper)] p-3.5">
              <dl className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2 text-[var(--feastora-muted)]">
                  <dt>Rate per person</dt>
                  <dd className="font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {formatBdt(booking.package.pricePerPerson)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 text-[var(--feastora-muted)]">
                  <dt>Guests</dt>
                  <dd className="font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {booking.guestCount}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[var(--feastora-border)] pt-2 text-sm font-bold text-[var(--feastora-ink)]">
                  <dt>Total due</dt>
                  <dd className="tabular-nums">{formatBdt(totalBdt)}</dd>
                </div>
              </dl>
            </div>

            {booking.payment.status === "paid" ? (
              <div className="mt-4 space-y-2 rounded-2xl border border-[#bcebe2] bg-[#eefbf8] p-4 text-xs text-[#0f6457]">
                <p className="flex items-center gap-2 font-bold">
                  <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
                  Paid via{" "}
                  {booking.payment.method
                    ? paymentMethodLabel[booking.payment.method]
                    : "verified gateway"}
                </p>
                {booking.payment.paidAt && (
                  <p className="text-[11px] opacity-85">
                    Verified {formatDateTime(booking.payment.paidAt)}
                  </p>
                )}
                {booking.payment.providerReference && (
                  <p className="truncate font-mono text-[11px]">
                    Ref: {booking.payment.providerReference}
                  </p>
                )}
                {booking.payment.manualDetails?.transactionId && (
                  <p className="truncate font-mono text-[11px]">
                    TrxID: {booking.payment.manualDetails.transactionId}
                  </p>
                )}
              </div>
            ) : booking.payment.status === "not_due" ? (
              <p className="mt-4 flex items-start gap-2 rounded-2xl bg-[var(--feastora-paper)]/70 p-3.5 text-xs leading-5 text-[var(--feastora-muted)]">
                <Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Payment unlocks automatically once the caterer marks this
                event as Completed.
              </p>
            ) : booking.payment.status === "manual_pending" ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-[#f5d5a6] bg-[#fff9ef] p-4 text-xs text-[#6e460d]">
                <p className="flex items-center gap-1.5 font-bold">
                  <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
                  Verified online payment required
                </p>
                <p className="text-[11px] leading-5 opacity-90">
                  Manual confirmation is disabled. Complete verified checkout
                  via Stripe or SSLCommerz to mark this booking as Paid.
                </p>
                {booking.payment.manualDetails && (
                  <dl className="space-y-1 border-t border-[#f0dfc2] pt-2 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <dt className="opacity-75">Channel</dt>
                      <dd className="font-semibold">
                        {MANUAL_CHANNEL_LABELS[
                          booking.payment.manualDetails.channel
                        ] ?? booking.payment.manualDetails.channel}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="opacity-75">Sender</dt>
                      <dd className="truncate font-semibold">
                        {booking.payment.manualDetails.senderName}
                      </dd>
                    </div>
                    {booking.payment.manualDetails.transactionId && (
                      <div className="flex justify-between gap-2">
                        <dt className="opacity-75">TrxID</dt>
                        <dd className="truncate font-mono font-semibold">
                          {booking.payment.manualDetails.transactionId}
                        </dd>
                      </div>
                    )}
                  </dl>
                )}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={isWorking}
                    onClick={() => void handleOnlinePayment("stripe")}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[var(--feastora-night)] px-4 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] disabled:opacity-50"
                  >
                    <CreditCard
                      className="size-3.5 text-[#7ef0dd]"
                      aria-hidden="true"
                    />
                    Pay with Stripe
                  </button>
                  <button
                    type="button"
                    disabled={isWorking}
                    onClick={() => void handleOnlinePayment("sslcommerz")}
                    className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-xs font-bold text-[var(--feastora-ink)] transition hover:border-[#3bcbb5] disabled:opacity-50"
                  >
                    <Globe
                      className="size-3.5 text-[#1ca992]"
                      aria-hidden="true"
                    />
                    Pay with SSLCommerz
                  </button>
                </div>
              </div>
            ) : booking.payment.status === "checkout_pending" ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-[#c7daf9] bg-[#edf2fd] p-4">
                <p className="text-xs leading-5 text-[#2f52a3]">
                  Complete your checkout with{" "}
                  <strong>
                    {booking.payment.method
                      ? paymentMethodLabel[booking.payment.method]
                      : "your provider"}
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
                    booking.payment.method === "stripe"
                      ? void handleVerifyPayment()
                      : void handleRefresh()
                  }
                  className="block w-full text-center text-xs font-bold text-[#2f52a3] underline underline-offset-4 disabled:opacity-50"
                >
                  Refresh payment status
                </button>
              </div>
            ) : booking.status === "completed" ? (
              <div className="mt-4 space-y-2.5">
                {booking.payment.status === "failed" && (
                  <p className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[11px] font-medium text-[#b91c1c]">
                    Your previous payment attempt failed. Please retry below via
                    Stripe or SSLCommerz.
                  </p>
                )}
                <p className="text-[11px] font-medium text-[var(--feastora-muted)]">
                  Pay the full amount through a verified online gateway:
                </p>
                <button
                  type="button"
                  disabled={isWorking}
                  onClick={() => void handleOnlinePayment("stripe")}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-xl bg-[linear-gradient(120deg,#17263a_0%,#101827_100%)] px-4 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    {isWorking ? (
                      <LoaderCircle
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <CreditCard
                        className="size-4 text-[#7ef0dd]"
                        aria-hidden="true"
                      />
                    )}
                    Pay with Stripe
                  </span>
                  <span className="text-[10px] font-medium text-white/60">
                    Card
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isWorking}
                  onClick={() => void handleOnlinePayment("sslcommerz")}
                  className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-xs font-bold text-[var(--feastora-ink)] transition hover:border-[#3bcbb5] hover:bg-[#f2fbf9] disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    <Globe
                      className="size-4 text-[#1ca992]"
                      aria-hidden="true"
                    />
                    Pay with SSLCommerz
                  </span>
                  <span className="text-[10px] font-medium text-[var(--feastora-muted)]">
                    BDT
                  </span>
                </button>
                <p className="flex items-start gap-1.5 rounded-xl bg-[var(--feastora-paper)] px-3 py-2 text-[11px] leading-4 text-[var(--feastora-muted)]">
                  <ShieldCheck
                    className="mt-0.5 size-3.5 shrink-0 text-[#0f6457]"
                    aria-hidden="true"
                  />
                  Verified server-side after checkout. Payments are never marked
                  paid manually.
                </p>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-[var(--feastora-paper)] p-3.5 text-xs leading-5 text-[var(--feastora-muted)]">
                Payment options will unlock when your caterer marks the event
                complete.
              </p>
            )}

            {canReview && (
              <Link
                href={`/packages/${encodeURIComponent(booking.packageId)}#reviews`}
                className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_20px_rgba(255,107,87,0.24)] transition hover:bg-[var(--feastora-accent-bright)]"
              >
                <Star className="size-3.5" aria-hidden="true" />
                Leave a package review
              </Link>
            )}
          </section>

          {booking.manager && (
            <section className="rounded-[24px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.04)]">
              <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#0f6457] uppercase">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                Catering partner
              </p>
              <div className="mt-3.5 flex items-start gap-3">
                <ProfileAvatar
                  imageUrl={booking.manager.image}
                  initial={
                    booking.manager.name.trim().charAt(0).toUpperCase() || "C"
                  }
                  className="size-11 shrink-0 text-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-base font-semibold text-[var(--feastora-ink)]">
                    {booking.manager.name}
                  </p>
                  {booking.manager.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--feastora-muted)]">
                      <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{booking.manager.location}</span>
                    </p>
                  )}
                  {booking.manager.phoneNumber && (
                    <a
                      href={`tel:${booking.manager.phoneNumber}`}
                      className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
                    >
                      <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                      {booking.manager.phoneNumber}
                    </a>
                  )}
                </div>
              </div>
            </section>
          )}

          <Link
            href={`/packages/${encodeURIComponent(booking.packageId)}`}
            className="flex items-center justify-between gap-2 rounded-[20px] border border-[var(--feastora-border)] bg-white px-5 py-3.5 text-xs font-bold text-[var(--feastora-ink)] shadow-[0_8px_24px_rgba(16,24,39,0.03)] transition hover:border-[var(--feastora-accent)]/45 hover:text-[var(--feastora-accent-deep)]"
          >
            View live package page
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>

      <Dialog
        open={cancelOpen}
        onOpenChange={(open) => {
          if (!isCancelling) setCancelOpen(open)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-semibold">
              Cancel booking request?
            </DialogTitle>
            <DialogDescription className="text-xs">
              This cancels your pending request for{" "}
              <strong>{booking.package.name}</strong>.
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
              onClick={() => setCancelOpen(false)}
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
        </DialogContent>
      </Dialog>
    </div>
  )
}
