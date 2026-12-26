"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  CalendarCheck2,
  CircleDollarSign,
  Eye,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  UserCog,
  UsersRound,
} from "lucide-react"
import { toast } from "sonner"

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
  fetchAdminCustomerDetails,
  fetchAdminCustomers,
  updateUserRole,
  type AdminCustomerDetailsResponse,
  type AdminCustomerRecord,
  type AdminCustomersResponse,
} from "@/lib/admin/console-api"
import type { BookingStatusKey } from "@/lib/admin/overview-api"
import { cn } from "@/lib/shared/utils"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatCompactBdt,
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

const FILTER_TABS = [
  { value: "all", label: "All customers" },
  { value: "with-bookings", label: "With bookings" },
  { value: "new-30d", label: "New (30d)" },
] as const

const SORT_OPTIONS = [
  { value: "recent", label: "Newest joined" },
  { value: "spent-high", label: "Highest spent" },
  { value: "bookings-high", label: "Most bookings" },
  { value: "name", label: "Name (A–Z)" },
] as const

const PAGE_LIMIT = 12

export function AdminCustomersPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminCustomersResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [filter, setFilter] = useState<string>("all")
  const [sort, setSort] = useState<string>("recent")
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [roleTarget, setRoleTarget] = useState<AdminCustomerRecord | null>(null)
  const [nextRole, setNextRole] = useState<"customer" | "manager" | "admin">(
    "manager"
  )
  const [isUpdatingRole, setIsUpdatingRole] = useState(false)
  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [details, setDetails] = useState<AdminCustomerDetailsResponse | null>(
    null
  )
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      filter: string
      sort: string
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchAdminCustomers({ ...params, limit: PAGE_LIMIT }, controller.signal)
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
              : "Could not load customers"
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
    void runFetch({ search: "", filter: "all", sort: "recent", page: 1 })
    return () => {
      abortRef.current?.abort()
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    }
  }, [runFetch])

  useEffect(() => {
    if (!detailsId) return
    const controller = new AbortController()
    const id = detailsId
    void Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      setIsLoadingDetails(true)
      setDetails(null)
      fetchAdminCustomerDetails(id, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setDetails(result)
        })
        .catch((requestError: unknown) => {
          if (!controller.signal.aborted) {
            toast.error(
              requestError instanceof Error
                ? requestError.message
                : "Could not load customer details"
            )
            setDetailsId(null)
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoadingDetails(false)
        })
    })
    return () => controller.abort()
  }, [detailsId])

  async function handleConfirmRoleChange() {
    if (!roleTarget) return
    setIsUpdatingRole(true)
    try {
      await updateUserRole(roleTarget.id, nextRole)
      toast.success(`${roleTarget.name} is now a ${nextRole}.`)
      setRoleTarget(null)
      triggerQuery({ search: activeSearch, filter, sort, page })
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update role"
      )
    } finally {
      setIsUpdatingRole(false)
    }
  }

  const triggerQuery = useCallback(
    (next: { search: string; filter: string; sort: string; page: number }) => {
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
      triggerQuery({ search: trimmed, filter, sort, page: 1 })
    }, 300)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    setPage(1)
    triggerQuery({ search: trimmed, filter, sort, page: 1 })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setPage(1)
    triggerQuery({ search: "", filter, sort, page: 1 })
  }

  function handleReset() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setFilter("all")
    setSort("recent")
    setPage(1)
    triggerQuery({ search: "", filter: "all", sort: "recent", page: 1 })
  }

  const stats = data?.stats
  const customers = data?.customers ?? []
  const pagination = data?.pagination
  const hasFilters =
    Boolean(activeSearch) || filter !== "all" || sort !== "recent"

  return (
    <div className="space-y-6 sm:space-y-7">
      <AdminHeroBanner
        eyebrow="Admin console · Customer insights"
        title="Platform"
        accent="customers"
        description="Browse registered guests, track booking engagement, and review total paid spend across Feastora."
        icon={UsersRound}
        isBusy={isInitialLoading || isFetching}
        onRefresh={() =>
          triggerQuery({ search: activeSearch, filter, sort, page })
        }
      />

      {isInitialLoading ? (
        <AdminConsoleSkeleton />
      ) : error && !data ? (
        <AdminErrorState
          title="Could not load customers"
          message={error}
          onRetry={() => {
            setIsInitialLoading(true)
            void runFetch({ search: activeSearch, filter, sort, page })
          }}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total customers"
              value={stats.total.toLocaleString("en-BD")}
              hint={`${stats.withBookings.toLocaleString("en-BD")} have booked at least once`}
              icon={UsersRound}
              iconClass="bg-white/10 text-[#7ef0dd]"
              featured
              index={0}
            />
            <AdminStatCard
              label="Joined (30 days)"
              value={stats.newIn30d.toLocaleString("en-BD")}
              hint="Recent customer sign-ups"
              icon={Sparkles}
              iconClass="bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]"
              index={1}
            />
            <AdminStatCard
              label="Active bookers"
              value={stats.withBookings.toLocaleString("en-BD")}
              hint={
                stats.total > 0
                  ? `${Math.round((stats.withBookings / stats.total) * 100)}% booking conversion`
                  : "No customers yet"
              }
              icon={CalendarCheck2}
              iconClass="bg-[var(--feastora-mint-tint)] text-[#0f6457]"
              index={2}
            />
            <AdminStatCard
              label="Total paid spend"
              value={formatCompactBdt(stats.totalSpentBdt)}
              hint="Lifetime verified customer payments"
              icon={CircleDollarSign}
              iconClass="bg-[#edf2fd] text-[#2f52a3]"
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
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <AdminSearchInput
                value={searchInput}
                onChange={handleSearchChange}
                onSubmit={handleSearchSubmit}
                onClear={handleClearSearch}
                placeholder="Search by name, email, phone, or location..."
                ariaLabel="Search customers on server"
                isFetching={isFetching}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="tablist"
                  aria-label="Filter customers"
                  className="inline-flex rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-1"
                >
                  {FILTER_TABS.map((tab) => {
                    const active = filter === tab.value
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setFilter(tab.value)
                          setPage(1)
                          triggerQuery({
                            search: activeSearch,
                            filter: tab.value,
                            sort,
                            page: 1,
                          })
                        }}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                          active
                            ? "bg-[var(--feastora-night)] text-white shadow-sm"
                            : "text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                        )}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                <select
                  value={sort}
                  onChange={(event) => {
                    const nextSort = event.target.value
                    setSort(nextSort)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      filter,
                      sort: nextSort,
                      page: 1,
                    })
                  }}
                  aria-label="Sort customers"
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

            {customers.length ? (
              <>
                <div
                  className={cn(
                    "mt-6 hidden overflow-x-auto transition-opacity duration-200 lg:block",
                    isFetching && "opacity-60"
                  )}
                >
                  <table className="w-full min-w-[820px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--feastora-border)] text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                        <th className="pr-4 pb-3">Customer</th>
                        <th className="px-4 pb-3">Contact</th>
                        <th className="px-4 pb-3 text-center">Bookings</th>
                        <th className="px-4 pb-3 text-center">Completed</th>
                        <th className="px-4 pb-3 text-right">Total spent</th>
                        <th className="px-4 pb-3 text-right">Joined</th>
                        <th className="pl-4 pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--feastora-border)]/65 text-xs">
                      {customers.map((customer) => (
                        <tr
                          key={customer.id}
                          className="transition-colors hover:bg-[var(--feastora-paper)]/75"
                        >
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <ProfileAvatar
                                imageUrl={customer.image}
                                initial={customer.name.charAt(0).toUpperCase() || "C"}
                                className="size-10 shrink-0 text-xs"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                                    {customer.name}
                                  </p>
                                  {customer.isNew30d && (
                                    <span className="rounded-full bg-[var(--feastora-mint-tint)] px-2 py-0.5 text-[10px] font-bold text-[#0f6457]">
                                      New
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-[var(--feastora-muted)]">
                                  {customer.email || "—"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1 text-[11px] text-[var(--feastora-muted)]">
                              <span className="inline-flex items-center gap-1.5">
                                <Phone className="size-3" aria-hidden="true" />
                                {customer.phoneNumber || "Not added"}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="size-3" aria-hidden="true" />
                                {customer.location || "Not added"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center">
                            <span className="inline-flex rounded-full bg-[var(--feastora-paper-soft)] px-3 py-1 text-xs font-bold text-[var(--feastora-ink)] tabular-nums">
                              {customer.bookingCount}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-center font-semibold text-[var(--feastora-ink-soft)] tabular-nums">
                            {customer.completedCount}
                          </td>
                          <td className="px-4 py-4 text-right font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatBdt(customer.totalSpentBdt)}
                          </td>
                          <td className="px-4 py-4 text-right text-[var(--feastora-muted)] tabular-nums">
                            {formatShortDate(customer.createdAt)}
                          </td>
                          <td className="py-4 pl-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDetailsId(customer.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-2.5 text-[11px] font-semibold text-[var(--feastora-ink-soft)] hover:border-[var(--feastora-accent)]"
                              >
                                <Eye className="size-3" aria-hidden="true" />
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setNextRole("manager")
                                  setRoleTarget(customer)
                                }}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-accent)]/40 bg-[#fff5f2] px-2.5 text-[11px] font-bold text-[var(--feastora-accent-deep)] hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-night)]"
                              >
                                <UserCog className="size-3" aria-hidden="true" />
                                Role
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div
                  className={cn(
                    "mt-5 grid gap-3 transition-opacity duration-200 sm:grid-cols-2 lg:hidden",
                    isFetching && "opacity-60"
                  )}
                >
                  {customers.map((customer) => (
                    <div
                      key={customer.id}
                      className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <ProfileAvatar
                          imageUrl={customer.image}
                          initial={customer.name.charAt(0).toUpperCase() || "C"}
                          className="size-10 shrink-0 text-xs"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                            {customer.name}
                          </p>
                          <p className="truncate text-[11px] text-[var(--feastora-muted)]">
                            {customer.email}
                          </p>
                        </div>
                        {customer.isNew30d && (
                          <span className="rounded-full bg-[var(--feastora-mint-tint)] px-2 py-0.5 text-[10px] font-bold text-[#0f6457]">
                            New
                          </span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-2.5 text-center">
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Bookings
                          </p>
                          <p className="mt-0.5 font-bold tabular-nums">
                            {customer.bookingCount}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-2.5 text-center">
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Done
                          </p>
                          <p className="mt-0.5 font-bold tabular-nums">
                            {customer.completedCount}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[var(--feastora-border)] bg-white p-2.5 text-center">
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Spent
                          </p>
                          <p className="mt-0.5 truncate font-bold tabular-nums">
                            {formatCompactBdt(customer.totalSpentBdt)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailsId(customer.id)}
                          className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white text-xs font-semibold text-[var(--feastora-ink-soft)]"
                        >
                          <Eye className="size-3.5" aria-hidden="true" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNextRole("manager")
                            setRoleTarget(customer)
                          }}
                          className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-full bg-[var(--feastora-night)] text-xs font-bold text-white"
                        >
                          <UserCog className="size-3.5" aria-hidden="true" />
                          Change role
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {pagination && (
                  <AdminPaginationBar
                    pagination={pagination}
                    noun={["customer", "customers"]}
                    activeSearch={activeSearch}
                    isFetching={isFetching}
                    onPageChange={(nextPage) => {
                      setPage(nextPage)
                      triggerQuery({
                        search: activeSearch,
                        filter,
                        sort,
                        page: nextPage,
                      })
                    }}
                  />
                )}
              </>
            ) : (
              <AdminEmptyState
                icon={UsersRound}
                title={
                  hasFilters
                    ? "No customers match your filters"
                    : "No customers yet"
                }
                description={
                  hasFilters
                    ? "Try a different search query or reset your active filters."
                    : "Customer accounts will appear here as guests sign up."
                }
                onReset={hasFilters ? handleReset : undefined}
              />
            )}
          </motion.section>
        </>
      ) : null}

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => {
          if (!open && !isUpdatingRole) setRoleTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {roleTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl font-semibold">
                  Change account role
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Assign a new platform role for{" "}
                  <strong>{roleTarget.name}</strong> ({roleTarget.email}).
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-2">
                {(["customer", "manager", "admin"] as const).map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => setNextRole(roleOption)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-xs font-bold capitalize transition",
                      nextRole === roleOption
                        ? "border-[var(--feastora-accent)] bg-[#fff5f2] text-[var(--feastora-accent-deep)] ring-2 ring-[var(--feastora-accent)]/20"
                        : "border-[var(--feastora-border)] bg-white text-[var(--feastora-ink-soft)]"
                    )}
                  >
                    {roleOption}
                  </button>
                ))}
              </div>
              <DialogFooter>
                <button
                  type="button"
                  disabled={isUpdatingRole}
                  onClick={() => setRoleTarget(null)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isUpdatingRole || nextRole === "customer"}
                  onClick={() => void handleConfirmRoleChange()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white disabled:opacity-50"
                >
                  {isUpdatingRole && (
                    <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Update to {nextRole}
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(detailsId)}
        onOpenChange={(open) => {
          if (!open) setDetailsId(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-semibold">
              {details?.customer.name ?? "Customer profile"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Account overview and recent booking history.
            </DialogDescription>
          </DialogHeader>
          {isLoadingDetails ? (
            <div className="flex min-h-36 items-center justify-center gap-2 text-xs text-[var(--feastora-muted)]">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Loading customer details...
            </div>
          ) : details ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/70 p-4 text-xs">
                <ProfileAvatar
                  imageUrl={details.customer.image}
                  initial={details.customer.name.charAt(0).toUpperCase() || "C"}
                  className="size-12 shrink-0 text-sm"
                />
                <div className="space-y-1">
                  <p className="font-semibold text-[var(--feastora-ink)]">
                    {details.customer.name}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-[var(--feastora-muted)]">
                    <Mail className="size-3" aria-hidden="true" />
                    {details.customer.email}
                  </p>
                  {details.customer.phoneNumber && (
                    <p className="inline-flex items-center gap-1.5 text-[var(--feastora-muted)]">
                      <Phone className="size-3" aria-hidden="true" />
                      {details.customer.phoneNumber}
                    </p>
                  )}
                  {details.customer.location && (
                    <p className="inline-flex items-center gap-1.5 text-[var(--feastora-muted)]">
                      <MapPin className="size-3" aria-hidden="true" />
                      {details.customer.location}
                    </p>
                  )}
                  {details.customer.bio && (
                    <p className="pt-1 text-[var(--feastora-ink-soft)]">
                      {details.customer.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
                  Recent bookings ({details.bookings.length})
                </p>
                {details.bookings.length ? (
                  details.bookings.map((booking) => {
                    const meta =
                      BOOKING_STATUS_META[booking.status as BookingStatusKey] ??
                      BOOKING_STATUS_META.requested
                    return (
                      <div
                        key={booking.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)] bg-white p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[var(--feastora-ink)]">
                            {booking.packageName}
                          </p>
                          <p className="text-[11px] text-[var(--feastora-muted)]">
                            {booking.reference} · {formatShortDate(booking.eventDate)} ·{" "}
                            {booking.guestCount} guests
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold",
                              meta.pillClass
                            )}
                          >
                            {meta.label}
                          </span>
                          <span className="font-bold tabular-nums">
                            {formatBdt(booking.totalAmountBdt)}
                          </span>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <p className="text-xs text-[var(--feastora-muted)]">
                    No bookings submitted yet.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
