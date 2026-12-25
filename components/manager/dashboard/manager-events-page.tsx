"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  ChefHat,
  Clock3,
  Eye,
  Flame,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  fetchManagerBookings,
  updateManagerBookingStatus,
} from "@/lib/manager/bookings-api"
import type { BookingStatus, CateringBooking } from "@/lib/shared/booking-types"
import { cn } from "@/lib/shared/utils"

type EventTab =
  | "active"
  | "confirmed"
  | "preparing"
  | "in_progress"
  | "completed"
  | "all"

const EVENT_TABS: { value: EventTab; label: string }[] = [
  { value: "active", label: "Active schedule" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All events" },
]

const NEXT_STEP_ACTION: Partial<
  Record<BookingStatus, { status: BookingStatus; label: string; style: string }>
> = {
  confirmed: {
    status: "preparing",
    label: "Start preparing",
    style: "bg-[#e0a14a] text-[#101827] hover:bg-[#d19036]",
  },
  preparing: {
    status: "in_progress",
    label: "Mark in progress",
    style: "bg-[#6d4aa3] text-white hover:bg-[#5c3b8d]",
  },
  in_progress: {
    status: "completed",
    label: "Complete event",
    style: "bg-[#0f6457] text-white hover:bg-[#0c5247]",
  },
}

function getCountdownBadge(iso: string, status: BookingStatus, nowMs: number) {
  if (status === "completed") return { label: "Done", tone: "bg-[#e4f7f3] text-[#0f6457]" }
  if (status === "cancelled") return { label: "Cancelled", tone: "bg-[#fff0ed] text-[#b43e2d]" }
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const diffDays = Math.ceil((date.getTime() - nowMs) / (24 * 60 * 60 * 1000))
  if (diffDays < 0) return { label: "Past date", tone: "bg-[#fff0ed] text-[#b43e2d]" }
  if (diffDays === 0) return { label: "Today", tone: "bg-[#ff6b57] text-[#101827]" }
  if (diffDays === 1) return { label: "Tomorrow", tone: "bg-[#fdf3e3] text-[#8a5912]" }
  if (diffDays <= 7) return { label: `In ${diffDays}d`, tone: "bg-[#edf2fd] text-[#2f52a3]" }
  return { label: `In ${diffDays}d`, tone: "bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink-soft)]" }
}

function formatDateTime(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function EventsSkeleton() {
  return (
    <div role="status" aria-label="Loading events" className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-[132px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[132px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white p-5"
          />
        ))}
      </div>
      <div className="h-[380px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
    </div>
  )
}

export function ManagerEventsPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<EventTab>("active")
  const [search, setSearch] = useState("")
  const [workingId, setWorkingId] = useState<string | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<CateringBooking | null>(
    null
  )
  const [nowMs] = useState(() => Date.now())

  const loadEvents = useCallback(async (isInitial = false) => {
    if (isInitial) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      const result = await fetchManagerBookings()
      setBookings(result)
      setError(null)
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your events"
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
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
            : "Could not load your events"
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function advanceStatus(booking: CateringBooking, next: BookingStatus) {
    setWorkingId(booking.id)
    try {
      const updated = await updateManagerBookingStatus(booking.id, next)
      setBookings((current) =>
        current.map((item) => (item.id === booking.id ? updated : item))
      )
      if (selectedEvent?.id === booking.id) {
        setSelectedEvent(updated)
      }
      toast.success(
        `${booking.package.name} moved to ${BOOKING_STATUS_META[next].label}.`
      )
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update event status"
      )
    } finally {
      setWorkingId(null)
    }
  }

  const eventRecords = useMemo(
    () => bookings.filter((item) => item.status !== "requested"),
    [bookings]
  )

  const stats = useMemo(() => {
    const active = eventRecords.filter((item) =>
      ["confirmed", "preparing", "in_progress"].includes(item.status)
    )
    const preparing = eventRecords.filter((item) => item.status === "preparing")
    const inProgress = eventRecords.filter(
      (item) => item.status === "in_progress"
    )
    const completed = eventRecords.filter((item) => item.status === "completed")
    const totalGuests = active.reduce((sum, item) => sum + item.guestCount, 0)
    return {
      activeCount: active.length,
      preparingCount: preparing.length,
      inProgressCount: inProgress.length,
      completedCount: completed.length,
      totalGuests,
    }
  }, [eventRecords])

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = eventRecords.filter((item) => {
      if (tab === "active") {
        if (!["confirmed", "preparing", "in_progress"].includes(item.status)) {
          return false
        }
      } else if (tab !== "all" && item.status !== tab) {
        return false
      }
      if (!q) return true
      return (
        item.package.name.toLowerCase().includes(q) ||
        item.customer.name.toLowerCase().includes(q) ||
        item.eventLocation.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    })

    return [...base].sort((a, b) => {
      const aTime = new Date(a.eventDate).getTime()
      const bTime = new Date(b.eventDate).getTime()
      if (tab === "completed") return bTime - aTime
      return aTime - bTime
    })
  }, [eventRecords, search, tab])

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
              Manager workspace · Live event schedule
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              Event{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                operations
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Coordinate confirmed gatherings, track countdowns, and move events
              seamlessly from preparation to completion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadEvents(false)}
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
              href="/dashboard/manager"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Overview
            </Link>
          </div>
        </div>
      </motion.section>

      {isLoading ? (
        <EventsSkeleton />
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
            onClick={() => void loadEvents(true)}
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
                    Active events
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold tabular-nums">
                    {stats.activeCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7ef0dd]">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="relative mt-4 text-[11px] font-medium text-white/60 tabular-nums">
                {stats.totalGuests.toLocaleString("en-BD")} upcoming guests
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
                    Preparing
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.preparingCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fdf3e3] text-[#8a5912]">
                  <ChefHat className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                In kitchen &amp; logistics prep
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
                    Live right now
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.inProgressCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#f3edfc] text-[#5e3a8c]">
                  <Flame className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Currently being served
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
                    Completed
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
                Successfully delivered events
              </p>
            </motion.div>
          </div>

          <section className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="relative w-full xl:max-w-sm">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--feastora-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search event, customer, or venue..."
                  aria-label="Search events"
                  className="h-10 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-9 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-[var(--feastora-muted)] hover:bg-[var(--feastora-paper-soft)]"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Filter events by stage"
                className="flex flex-wrap gap-1.5"
              >
                {EVENT_TABS.map((item) => {
                  const active = tab === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.value)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition",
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

            {filteredEvents.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filteredEvents.map((event, index) => {
                  const statusMeta =
                    BOOKING_STATUS_META[event.status] ??
                    BOOKING_STATUS_META.confirmed
                  const countdown = getCountdownBadge(
                    event.eventDate,
                    event.status,
                    nowMs
                  )
                  const nextAction = NEXT_STEP_ACTION[event.status]
                  const isBusy = workingId === event.id
                  const eventDate = new Date(event.eventDate)
                  const dayNum = Number.isNaN(eventDate.getTime())
                    ? "—"
                    : String(eventDate.getDate())
                  const monthShort = Number.isNaN(eventDate.getTime())
                    ? ""
                    : eventDate.toLocaleString("en-US", { month: "short" })

                  return (
                    <motion.article
                      key={event.id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.34,
                        delay: prefersReducedMotion ? 0 : index * 0.04,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-5 transition-shadow hover:bg-white hover:shadow-[0_14px_32px_rgba(16,24,39,0.07)]"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-[var(--feastora-night)] py-2.5 text-white shadow-sm">
                          <span className="text-[10px] font-bold tracking-wider text-[var(--feastora-accent-bright)] uppercase">
                            {monthShort}
                          </span>
                          <span className="font-serif text-2xl leading-none font-semibold tabular-nums">
                            {dayNum}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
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
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                  countdown.tone
                                )}
                              >
                                {countdown.label}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 truncate font-serif text-lg font-semibold text-[var(--feastora-ink)]">
                            {event.package.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-[var(--feastora-ink-soft)]">
                            {event.customer.name} ·{" "}
                            <span className="font-bold tabular-nums">
                              {formatBdt(
                                Math.round(event.totalAmountInPaisa / 100)
                              )}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-1.5 rounded-xl border border-[var(--feastora-border)] bg-white p-3 text-xs text-[var(--feastora-muted)]">
                        <p className="flex items-center gap-2">
                          <Clock3
                            className="size-3.5 text-[var(--feastora-accent-deep)]"
                            aria-hidden="true"
                          />
                          {formatDateTime(event.eventDate)}
                        </p>
                        <p className="flex items-center gap-2">
                          <UsersRound
                            className="size-3.5 text-[var(--feastora-accent-deep)]"
                            aria-hidden="true"
                          />
                          {event.guestCount} guests
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin
                            className="size-3.5 shrink-0 text-[var(--feastora-accent-deep)]"
                            aria-hidden="true"
                          />
                          <span className="truncate">{event.eventLocation}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(event)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-white px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          Details
                        </button>

                        {nextAction && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void advanceStatus(event, nextAction.status)
                            }
                            className={cn(
                              "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-sm transition disabled:opacity-60",
                              nextAction.style
                            )}
                          >
                            {isBusy && (
                              <LoaderCircle
                                className="size-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            {nextAction.label}
                          </button>
                        )}
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-14 text-center">
                <CalendarDays
                  className="size-7 text-[var(--feastora-muted)]/60"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
                  No events in this view
                </p>
                <p className="mt-1 max-w-sm text-xs text-[var(--feastora-muted)]">
                  Confirm incoming requests in Booking requests to populate your
                  event schedule.
                </p>
                <Link
                  href="/dashboard/manager/booking-requests"
                  className="mt-4 inline-flex h-9 items-center rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white"
                >
                  Open booking requests
                </Link>
              </div>
            )}
          </section>
        </>
      )}

      <Dialog
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEvent(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {selectedEvent && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle className="font-serif text-xl font-semibold">
                  {selectedEvent.package.name}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  {selectedEvent.package.category} ·{" "}
                  {formatBdt(
                    Math.round(selectedEvent.totalAmountInPaisa / 100)
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-2.5 rounded-2xl border border-[var(--feastora-border)] bg-white p-4 text-xs">
                <p className="font-semibold text-[var(--feastora-ink)]">
                  {selectedEvent.customer.name}
                </p>
                <a
                  href={`tel:${selectedEvent.customer.phoneNumber}`}
                  className="inline-flex items-center gap-2 text-[var(--feastora-accent-deep)] hover:underline"
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  {selectedEvent.customer.phoneNumber}
                </a>
                <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                  <Mail className="size-3.5" aria-hidden="true" />
                  {selectedEvent.customer.email}
                </p>
                <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatDateTime(selectedEvent.eventDate)} ·{" "}
                  {selectedEvent.guestCount} guests
                </p>
                <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {selectedEvent.eventLocation}
                </p>
              </div>

              {selectedEvent.notes && (
                <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-3.5 text-xs">
                  <p className="font-bold tracking-wide text-[var(--feastora-muted)] uppercase">
                    Customer notes
                  </p>
                  <p className="mt-1.5 leading-5 text-[var(--feastora-ink-soft)]">
                    {selectedEvent.notes}
                  </p>
                </div>
              )}

              {selectedEvent.statusHistory.length > 0 && (
                <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-4 text-xs">
                  <p className="font-bold tracking-wide text-[var(--feastora-muted)] uppercase">
                    Progress timeline
                  </p>
                  <ol className="mt-3 space-y-3 border-l-2 border-[var(--feastora-border)] pl-4">
                    {selectedEvent.statusHistory.map((step, index) => (
                      <li key={`${step.status}-${index}`} className="relative">
                        <span className="absolute top-1 -left-[21px] size-2.5 rounded-full bg-[var(--feastora-accent)] ring-2 ring-white" />
                        <p className="font-semibold text-[var(--feastora-ink)] capitalize">
                          {step.status.replace("_", " ")}
                          <span className="ml-2 text-[10px] font-normal text-[var(--feastora-muted)]">
                            {formatShortDate(step.at)}
                          </span>
                        </p>
                        {step.note && (
                          <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                            {step.note}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
