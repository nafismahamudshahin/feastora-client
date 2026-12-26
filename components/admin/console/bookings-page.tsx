"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  BadgeCheck,
  Ban,
  CalendarCheck2,
  CalendarDays,
  Clock3,
  Eye,
  Mail,
  MapPin,
  Phone,
  UsersRound,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  fetchAdminBookings,
  type AdminBookingRecord,
  type AdminBookingsResponse,
} from "@/lib/admin/console-api"
import { cn } from "@/lib/shared/utils"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatMethodLabel,
  formatShortDate,
} from "../overview/format"
import {
  AdminConsoleSkeleton,
  AdminEmptyState,
  AdminErrorState,
  AdminHeroBanner,
  AdminPaginationBar,
  AdminSearchInput,
  AdminStatCard,
} from "./admin-ui"

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "requested", label: "Requested" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const

const PAYMENT_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
  { value: "manual_pending", label: "Awaiting review" },
  { value: "checkout_pending", label: "Checkout pending" },
  { value: "due", label: "Due" },
  { value: "not_due", label: "Not due" },
] as const

const SORT_OPTIONS = [
  { value: "recent", label: "Newest first" },
  { value: "event-soon", label: "Event date (soonest)" },
  { value: "amount-high", label: "Highest amount" },
] as const

const PAYMENT_BADGE: Record<string, { label: string; className: string }> = {
  paid: { label: "Paid", className: "bg-[#e4f7f3] text-[#0f6457]" },
  failed: { label: "Failed", className: "bg-[#fee2e2] text-[#b91c1c]" },
  refunded: { label: "Refunded", className: "bg-[#f3edfc] text-[#5e3a8c]" },
  manual_pending: {
    label: "Awaiting review",
    className: "bg-[#fdf3e3] text-[#8a5912]",
  },
  checkout_pending: {
    label: "Checkout",
    className: "bg-[#edf2fd] text-[#2f52a3]",
  },
  due: { label: "Due", className: "bg-[#fff0ed] text-[#b43e2d]" },
  not_due: {
    label: "Not due",
    className: "bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]",
  },
}

const PAGE_LIMIT = 12

export function AdminBookingsPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminBookingsResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [paymentStatus, setPaymentStatus] = useState("all")
  const [managerId, setManagerId] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [sort, setSort] = useState("recent")
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedBooking, setSelectedBooking] =
    useState<AdminBookingRecord | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      status: string
      paymentStatus: string
      managerId: string
      dateFrom: string
      dateTo: string
      sort: string
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchAdminBookings(
        {
          search: params.search,
          status: params.status,
          paymentStatus: params.paymentStatus,
          ...(params.managerId !== "all" ? { managerId: params.managerId } : {}),
          ...(params.dateFrom ? { dateFrom: params.dateFrom } : {}),
          ...(params.dateTo ? { dateTo: params.dateTo } : {}),
          sort: params.sort,
          page: params.page,
          limit: PAGE_LIMIT,
        },
        controller.signal
      )
        .then((result) => {
          if (controller.signal.aborted) return
          setData(result)
          setPage(result.pagination.page)
          setError(null)
        })
        .catch((requestError: unknown) => {
          if (controller.signal.aborted) return
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load bookings"
          )
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsInitialLoading(false)
            setIsFetching(false)
          }
        })
    },
    []
  )

  useEffect(() => {
    void runFetch({
      search: "",
      status: "all",
      paymentStatus: "all",
      managerId: "all",
      dateFrom: "",
      dateTo: "",
      sort: "recent",
      page: 1,
    })
    return () => {
      abortRef.current?.abort()
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    }
  }, [runFetch])

  const triggerQuery = useCallback(
    (next: {
      search: string
      status: string
      paymentStatus: string
      managerId: string
      dateFrom: string
      dateTo: string
      sort: string
      page: number
    }) => {
      setIsFetching(true)
      void runFetch(next)
    },
    [runFetch]
  )

  function handleSearchChange(value: string) {
    setSearchInput(value)
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(() => {
      const trimmed = value.trim()
      setActiveSearch(trimmed)
      setPage(1)
      triggerQuery({
        search: trimmed,
        status,
        paymentStatus,
        managerId,
        dateFrom,
        dateTo,
        sort,
        page: 1,
      })
    }, 300)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    setPage(1)
    triggerQuery({
      search: trimmed,
      status,
      paymentStatus,
      managerId,
      dateFrom,
      dateTo,
      sort,
      page: 1,
    })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setPage(1)
    triggerQuery({
      search: "",
      status,
      paymentStatus,
      managerId,
      dateFrom,
      dateTo,
      sort,
      page: 1,
    })
  }

  function handleReset() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setStatus("all")
    setPaymentStatus("all")
    setManagerId("all")
    setDateFrom("")
    setDateTo("")
    setSort("recent")
    setPage(1)
    triggerQuery({
      search: "",
      status: "all",
      paymentStatus: "all",
      managerId: "all",
      dateFrom: "",
      dateTo: "",
      sort: "recent",
      page: 1,
    })
  }

  const stats = data?.stats
  const bookings = data?.bookings ?? []
  const managers = data?.managers ?? []
  const pagination = data?.pagination
  const hasFilters =
    Boolean(activeSearch) ||
    status !== "all" ||
    paymentStatus !== "all" ||
    managerId !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sort !== "recent"

  return (
    <div className="space-y-6 sm:space-y-7">
      <AdminHeroBanner
        eyebrow="Admin console · Event operations"
        title="All"
        accent="bookings"
        description="Monitor every catering request from submission to completion, inspect event timelines, and track payment readiness."
        icon={CalendarDays}
        isBusy={isInitialLoading || isFetching}
        onRefresh={() =>
          triggerQuery({
            search: activeSearch,
            status,
            paymentStatus,
            managerId,
            dateFrom,
            dateTo,
            sort,
            page,
          })
        }
      />

      {isInitialLoading ? (
        <AdminConsoleSkeleton />
      ) : error && !data ? (
        <AdminErrorState
          title="Could not load bookings"
          message={error}
          onRetry={() => {
            setIsInitialLoading(true)
            void runFetch({
              search: activeSearch,
              status,
              paymentStatus,
              managerId,
              dateFrom,
              dateTo,
              sort,
              page,
            })
          }}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total bookings"
              value={stats.total.toLocaleString("en-BD")}
              hint="All-time event requests"
              icon={CalendarCheck2}
              iconClass="bg-white/10 text-[#7ef0dd]"
              featured
              index={0}
            />
            <AdminStatCard
              label="Active events"
              value={stats.active.toLocaleString("en-BD")}
              hint="Requested through in-progress"
              icon={Clock3}
              iconClass="bg-[#edf2fd] text-[#2f52a3]"
              index={1}
            />
            <AdminStatCard
              label="Completed"
              value={stats.completed.toLocaleString("en-BD")}
              hint={
                stats.total > 0
                  ? `${Math.round((stats.completed / stats.total) * 100)}% completion rate`
                  : "No events completed yet"
              }
              icon={BadgeCheck}
              iconClass="bg-[var(--feastora-mint-tint)] text-[#0f6457]"
              index={2}
            />
            <AdminStatCard
              label="Cancelled"
              value={stats.cancelled.toLocaleString("en-BD")}
              hint="Cancelled before completion"
              icon={Ban}
              iconClass="bg-[#fff0ed] text-[#b43e2d]"
              index={3}
            />
          </div>

          <motion.section
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.42,
              delay: prefersReducedMotion ? 0 : 0.14,
            }}
            className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
          >
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <AdminSearchInput
                value={searchInput}
                onChange={handleSearchChange}
                onSubmit={handleSearchSubmit}
                onClear={handleClearSearch}
                placeholder="Search customer, package, location, or ID..."
                ariaLabel="Search bookings on server"
                isFetching={isFetching}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={status}
                  onChange={(event) => {
                    const nextStatus = event.target.value
                    setStatus(nextStatus)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status: nextStatus,
                      paymentStatus,
                      managerId,
                      dateFrom,
                      dateTo,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by event status"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <select
                  value={paymentStatus}
                  onChange={(event) => {
                    const nextPay = event.target.value
                    setPaymentStatus(nextPay)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      paymentStatus: nextPay,
                      managerId,
                      dateFrom,
                      dateTo,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by payment status"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {PAYMENT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <select
                  value={managerId}
                  onChange={(event) => {
                    const nextManager = event.target.value
                    setManagerId(nextManager)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      paymentStatus,
                      managerId: nextManager,
                      dateFrom,
                      dateTo,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by catering manager"
                  className="h-9 max-w-[180px] rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  <option value="all">All managers</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  value={dateFrom}
                  onChange={(event) => {
                    const nextFrom = event.target.value
                    setDateFrom(nextFrom)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      paymentStatus,
                      managerId,
                      dateFrom: nextFrom,
                      dateTo,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Event date from"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none"
                />

                <input
                  type="date"
                  value={dateTo}
                  onChange={(event) => {
                    const nextTo = event.target.value
                    setDateTo(nextTo)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      paymentStatus,
                      managerId,
                      dateFrom,
                      dateTo: nextTo,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Event date to"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none"
                />

                <select
                  value={sort}
                  onChange={(event) => {
                    const nextSort = event.target.value
                    setSort(nextSort)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      paymentStatus,
                      managerId,
                      dateFrom,
                      dateTo,
                      sort: nextSort,
                      page: 1,
                    })
                  }}
                  aria-label="Sort bookings"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {bookings.length ? (
              <>
                <div
                  className={cn(
                    "mt-6 hidden overflow-x-auto transition-opacity duration-200 lg:block",
                    isFetching && "opacity-60"
                  )}
                >
                  <table className="w-full min-w-[920px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--feastora-border)] text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                        <th className="pr-4 pb-3">Ref</th>
                        <th className="px-4 pb-3">Customer &amp; package</th>
                        <th className="px-4 pb-3">Event details</th>
                        <th className="px-4 pb-3">Event status</th>
                        <th className="px-4 pb-3">Payment</th>
                        <th className="px-4 pb-3 text-right">Amount</th>
                        <th className="pl-4 pb-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--feastora-border)]/65 text-xs">
                      {bookings.map((booking) => {
                        const statusMeta =
                          BOOKING_STATUS_META[booking.status] ??
                          BOOKING_STATUS_META.requested
                        const payMeta =
                          PAYMENT_BADGE[booking.paymentStatus] ??
                          PAYMENT_BADGE.not_due

                        return (
                          <tr
                            key={booking.id}
                            className="transition-colors hover:bg-[var(--feastora-paper)]/75"
                          >
                            <td className="py-4 pr-4 font-mono text-[11px] font-semibold text-[var(--feastora-ink)]">
                              {booking.reference}
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                                {booking.customer.name}
                              </p>
                              <p className="mt-0.5 max-w-[230px] truncate text-[11px] text-[var(--feastora-muted)]">
                                {booking.package.name}
                                {booking.managerName
                                  ? ` · ${booking.managerName}`
                                  : ""}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <p className="font-medium text-[var(--feastora-ink-soft)] tabular-nums">
                                {formatShortDate(booking.eventDate)}
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-2 text-[11px] text-[var(--feastora-muted)]">
                                <span className="inline-flex items-center gap-1">
                                  <UsersRound
                                    className="size-3"
                                    aria-hidden="true"
                                  />
                                  {booking.guestCount}
                                </span>
                                {booking.eventLocation && (
                                  <span className="max-w-[140px] truncate">
                                    · {booking.eventLocation}
                                  </span>
                                )}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={cn(
                                  "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap",
                                  statusMeta.pillClass
                                )}
                              >
                                {statusMeta.label}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={cn(
                                  "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap",
                                  payMeta.className
                                )}
                              >
                                {payMeta.label}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-right font-bold text-[var(--feastora-ink)] tabular-nums">
                              {formatBdt(booking.totalAmountBdt)}
                            </td>
                            <td className="py-4 pl-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedBooking(booking)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-white px-3 text-[11px] font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                              >
                                <Eye className="size-3.5" aria-hidden="true" />
                                Inspect
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div
                  className={cn(
                    "mt-5 grid gap-3 transition-opacity duration-200 sm:grid-cols-2 lg:hidden",
                    isFetching && "opacity-60"
                  )}
                >
                  {bookings.map((booking) => {
                    const statusMeta =
                      BOOKING_STATUS_META[booking.status] ??
                      BOOKING_STATUS_META.requested
                    return (
                      <div
                        key={booking.id}
                        className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-[10px] font-bold text-[var(--feastora-muted)]">
                              {booking.reference}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-[var(--feastora-ink)]">
                              {booking.customer.name}
                            </p>
                            <p className="truncate text-xs text-[var(--feastora-muted)]">
                              {booking.package.name}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                              statusMeta.pillClass
                            )}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-[var(--feastora-muted)] tabular-nums">
                            {formatShortDate(booking.eventDate)} ·{" "}
                            {booking.guestCount} guests
                          </span>
                          <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatBdt(booking.totalAmountBdt)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(booking)}
                          className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-white text-xs font-semibold text-[var(--feastora-ink-soft)]"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          View details
                        </button>
                      </div>
                    )
                  })}
                </div>

                {pagination && (
                  <AdminPaginationBar
                    pagination={pagination}
                    noun={["booking", "bookings"]}
                    activeSearch={activeSearch}
                    isFetching={isFetching}
                    onPageChange={(nextPage) => {
                      setPage(nextPage)
                      triggerQuery({
                        search: activeSearch,
                        status,
                        paymentStatus,
                        managerId,
                        dateFrom,
                        dateTo,
                        sort,
                        page: nextPage,
                      })
                    }}
                  />
                )}
              </>
            ) : (
              <AdminEmptyState
                icon={CalendarDays}
                title={
                  hasFilters
                    ? "No bookings match your filters"
                    : "No bookings yet"
                }
                description={
                  hasFilters
                    ? "Try adjusting your search or status filters."
                    : "Customer booking requests will appear here."
                }
                onReset={hasFilters ? handleReset : undefined}
              />
            )}
          </motion.section>
        </>
      ) : null}

      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => {
          if (!open) setSelectedBooking(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          {selectedBooking && (
            <div className="space-y-4">
              <DialogHeader>
                <div className="flex items-center justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle className="font-serif text-xl font-semibold">
                      {selectedBooking.package.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1 font-mono text-xs">
                      {selectedBooking.reference} ·{" "}
                      {formatBdt(selectedBooking.totalAmountBdt)}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="grid gap-2.5 rounded-2xl border border-[var(--feastora-border)] bg-white p-4 text-xs">
                <p className="font-semibold text-[var(--feastora-ink)]">
                  {selectedBooking.customer.name}
                </p>
                {selectedBooking.managerName && (
                  <p className="text-[var(--feastora-muted)]">
                    Caterer:{" "}
                    <strong className="text-[var(--feastora-ink-soft)]">
                      {selectedBooking.managerName}
                    </strong>
                  </p>
                )}
                {selectedBooking.customer.email && (
                  <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {selectedBooking.customer.email}
                  </p>
                )}
                {selectedBooking.customer.phoneNumber && (
                  <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                    <Phone className="size-3.5" aria-hidden="true" />
                    {selectedBooking.customer.phoneNumber}
                  </p>
                )}
                <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  {formatShortDate(selectedBooking.eventDate)} ·{" "}
                  {selectedBooking.guestCount} guests
                </p>
                {selectedBooking.eventLocation && (
                  <p className="inline-flex items-center gap-2 text-[var(--feastora-muted)]">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {selectedBooking.eventLocation}
                  </p>
                )}
              </div>

              {selectedBooking.notes && (
                <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-3.5 text-xs">
                  <p className="font-bold tracking-wide text-[var(--feastora-muted)] uppercase">
                    Customer notes
                  </p>
                  <p className="mt-1.5 leading-5 text-[var(--feastora-ink-soft)]">
                    {selectedBooking.notes}
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-3.5 text-xs">
                <p className="font-bold tracking-wide text-[var(--feastora-muted)] uppercase">
                  Payment summary
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[var(--feastora-ink-soft)]">
                    Method:{" "}
                    <strong>
                      {formatMethodLabel(
                        selectedBooking.paymentMethod ?? "Unselected"
                      )}
                    </strong>
                  </span>
                  <span className="font-bold text-[var(--feastora-ink)]">
                    {PAYMENT_BADGE[selectedBooking.paymentStatus]?.label ??
                      selectedBooking.paymentStatus}
                  </span>
                </div>
                {selectedBooking.providerReference && (
                  <p className="mt-1.5 font-mono text-[11px] text-[var(--feastora-muted)]">
                    Ref: {selectedBooking.providerReference}
                  </p>
                )}
              </div>

              {selectedBooking.statusHistory.length > 0 && (
                <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-4 text-xs">
                  <p className="font-bold tracking-wide text-[var(--feastora-muted)] uppercase">
                    Status timeline
                  </p>
                  <ol className="mt-3 space-y-3 border-l-2 border-[var(--feastora-border)] pl-4">
                    {selectedBooking.statusHistory.map((step, index) => (
                      <li key={`${step.status}-${index}`} className="relative">
                        <span className="absolute top-1 -left-[21px] size-2.5 rounded-full bg-[var(--feastora-accent)] ring-2 ring-white" />
                        <p className="font-semibold text-[var(--feastora-ink)] capitalize">
                          {step.status.replace("_", " ")}
                          {step.at && (
                            <span className="ml-2 text-[10px] font-normal text-[var(--feastora-muted)]">
                              {formatShortDate(step.at)}
                            </span>
                          )}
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
