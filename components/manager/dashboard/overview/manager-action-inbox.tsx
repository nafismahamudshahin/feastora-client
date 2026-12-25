"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  ClipboardCheck,
  Inbox,
  LoaderCircle,
  MapPin,
  UsersRound,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatShortDate,
} from "@/components/admin/overview/format"
import {
  updateManagerBookingStatus,
  updateManagerManualPayment,
} from "@/lib/manager/bookings-api"
import type {
  ManagerPendingAction,
  ManagerUpcomingEvent,
} from "@/lib/manager/overview-api"
import { cn } from "@/lib/shared/utils"

function getEventCountdown(iso: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const diffDays = Math.ceil((date.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
  if (diffDays < 0) return "Past due"
  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Tomorrow"
  return `In ${diffDays}d`
}

export function ManagerActionAndSchedule({
  pendingActions,
  upcomingSchedule,
  onActionCompleted,
}: {
  pendingActions: ManagerPendingAction[]
  upcomingSchedule: ManagerUpcomingEvent[]
  onActionCompleted: () => void
}) {
  const prefersReducedMotion = useReducedMotion()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [countdownSnapshot] = useState(() => upcomingSchedule.map((item) => getEventCountdown(item.eventDate)))

  async function handleBookingDecision(
    bookingId: string,
    status: "confirmed" | "cancelled"
  ) {
    setBusyId(bookingId)
    try {
      await updateManagerBookingStatus(bookingId, status)
      toast.success(
        status === "confirmed"
          ? "Booking request confirmed!"
          : "Booking request declined."
      )
      onActionCompleted()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Could not update booking"
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handlePaymentDecision(
    bookingId: string,
    action: "confirm" | "reject"
  ) {
    setBusyId(bookingId)
    try {
      await updateManagerManualPayment(bookingId, action)
      toast.success(
        action === "confirm"
          ? "Manual payment confirmed as paid!"
          : "Manual payment declined."
      )
      onActionCompleted()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Could not update payment"
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
              <Inbox className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                Action inbox
              </h2>
              <p className="text-xs text-[var(--feastora-muted)]">
                Confirm incoming requests and review manual payments right here.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/manager/booking-requests"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-ink)]"
          >
            All requests
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {pendingActions.length ? (
          <div className="mt-5 space-y-3">
            {pendingActions.map((item, index) => {
              const isPayment = item.actionType === "manual_payment"
              const isBusy = busyId === item.id

              return (
                <motion.div
                  key={item.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.3,
                    delay: prefersReducedMotion ? 0 : index * 0.04,
                  }}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--feastora-border)]/90 bg-[var(--feastora-paper)]/65 p-4 transition hover:border-[var(--feastora-accent)]/40 hover:bg-white hover:shadow-[0_8px_20px_rgba(16,24,39,0.04)] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          isPayment
                            ? "bg-[#fdf3e3] text-[#8a5912]"
                            : "bg-[#edf2fd] text-[#2f52a3]"
                        )}
                      >
                        {isPayment ? "Manual payment" : "New request"}
                      </span>
                      <span className="text-xs font-bold text-[var(--feastora-ink)] tabular-nums">
                        {formatBdt(item.amountBdt)}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                      {item.packageName}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--feastora-muted)]">
                      <span className="font-medium text-[var(--feastora-ink-soft)]">
                        {item.customerName}
                      </span>
                      <span>· {formatShortDate(item.eventDate)}</span>
                      <span className="inline-flex items-center gap-1">
                        · <UsersRound className="size-3" aria-hidden="true" />
                        {item.guestCount}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void (isPayment
                          ? handlePaymentDecision(item.id, "reject")
                          : handleBookingDecision(item.id, "cancelled"))
                      }
                      aria-label={isPayment ? "Reject payment" : "Decline request"}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 text-[11px] font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c] disabled:opacity-50"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      {isPayment ? "Reject" : "Decline"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void (isPayment
                          ? handlePaymentDecision(item.id, "confirm")
                          : handleBookingDecision(item.id, "confirmed"))
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--feastora-night)] px-3.5 text-[11px] font-bold text-white transition hover:bg-[#0f6457] disabled:opacity-60"
                    >
                      {isBusy ? (
                        <LoaderCircle
                          className="size-3 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check className="size-3.5" aria-hidden="true" />
                      )}
                      {isPayment ? "Confirm paid" : "Accept"}
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
              <ClipboardCheck className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
              You’re all caught up
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--feastora-muted)]">
              No pending booking requests or manual payments need review right
              now.
            </p>
          </div>
        )}
      </motion.section>

      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.45,
          delay: prefersReducedMotion ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#edf2fd] text-[#2f52a3]">
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                Upcoming events
              </h2>
              <p className="text-xs text-[var(--feastora-muted)]">
                Next confirmed catering dates.
              </p>
            </div>
          </div>
        </div>

        {upcomingSchedule.length ? (
          <ol className="mt-5 space-y-3">
            {upcomingSchedule.map((event, index) => {
              const statusMeta =
                BOOKING_STATUS_META[event.status] ??
                BOOKING_STATUS_META.confirmed
              const countdown = countdownSnapshot[index]
              return (
                <li
                  key={event.id}
                  className="rounded-2xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/65 p-3.5 transition hover:border-[var(--feastora-border)] hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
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
                  <p className="mt-2 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                    {event.packageName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--feastora-muted)]">
                    <span>{formatShortDate(event.eventDate)}</span>
                    <span>· {event.guestCount} guests</span>
                    {event.eventLocation && (
                      <span className="inline-flex min-w-0 items-center gap-1">
                        · <MapPin className="size-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{event.eventLocation}</span>
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-10 text-center">
            <CalendarClock
              className="size-6 text-[var(--feastora-muted)]/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
              Calendar is clear
            </p>
            <p className="mt-1 max-w-[210px] text-xs text-[var(--feastora-muted)]">
              Confirmed events will appear here in chronological order.
            </p>
          </div>
        )}
      </motion.section>
    </div>
  )
}
