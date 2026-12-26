"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { ProfileAvatar } from "@/components/shared/profile-avatar"
import {
  fetchAdminManagers,
  updateManagerSuspension,
  type AdminManagerRecord,
  type AdminManagersResponse,
  type ManagerSortOption,
  type ManagerStatusFilter,
  type ManagerSuspensionPayload,
} from "@/lib/admin/managers-api"
import { cn } from "@/lib/shared/utils"

import { AddManagerDialog } from "./add-manager-dialog"
import { ManagerDetailsDialog } from "./manager-details-dialog"
import { SuspendManagerDialog } from "./suspend-manager-dialog"

const STATUS_TABS: { value: ManagerStatusFilter; label: string }[] = [
  { value: "all", label: "All managers" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
]

const SORT_OPTIONS: { value: ManagerSortOption; label: string }[] = [
  { value: "recent", label: "Newest joined" },
  { value: "packages-high", label: "Most packages" },
  { value: "packages-low", label: "Fewest packages" },
  { value: "name", label: "Name (A–Z)" },
]

const PAGE_LIMIT = 12

function formatDate(iso: string | null) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getInitials(name: string) {
  const trimmed = name.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : "M"
}

function ManagersSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading managers"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="h-[132px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[132px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded-full bg-[var(--feastora-paper-soft)]" />
              <div className="size-9 rounded-xl bg-[var(--feastora-paper-soft)]" />
            </div>
            <div className="mt-6 h-8 w-16 rounded-lg bg-[var(--feastora-paper-soft)]" />
            <div className="mt-3 h-2.5 w-28 rounded-full bg-[var(--feastora-paper-soft)]" />
          </div>
        ))}
      </div>

      <div className="h-[440px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
    </div>
  )
}

export function AdminManagersPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminManagersResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<ManagerStatusFilter>("all")
  const [sortOption, setSortOption] = useState<ManagerSortOption>("recent")
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedManager, setSelectedManager] =
    useState<AdminManagerRecord | null>(null)
  const [detailsManagerId, setDetailsManagerId] = useState<string | null>(null)
  const [addManagerOpen, setAddManagerOpen] = useState(false)
  const [restoringId, setRestoringId] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      status: ManagerStatusFilter
      sort: ManagerSortOption
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchAdminManagers(
        {
          search: params.search,
          status: params.status,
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
              : "Could not load managers"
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
      sort: "recent",
      page: 1,
    })
    return () => {
      abortRef.current?.abort()
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current)
      }
    }
  }, [runFetch])

  const triggerQuery = useCallback(
    (next: {
      search: string
      status: ManagerStatusFilter
      sort: ManagerSortOption
      page: number
    }) => {
      setIsFetching(true)
      void runFetch(next)
    },
    [runFetch]
  )

  function handleSearchChange(value: string) {
    setSearchInput(value)
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
    }
    debounceRef.current = window.setTimeout(() => {
      const trimmed = value.trim()
      setActiveSearch(trimmed)
      setPage(1)
      triggerQuery({
        search: trimmed,
        status: statusFilter,
        sort: sortOption,
        page: 1,
      })
    }, 320)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    setPage(1)
    triggerQuery({
      search: trimmed,
      status: statusFilter,
      sort: sortOption,
      page: 1,
    })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
    setSearchInput("")
    setActiveSearch("")
    setPage(1)
    triggerQuery({
      search: "",
      status: statusFilter,
      sort: sortOption,
      page: 1,
    })
  }

  function handleStatusChange(nextStatus: ManagerStatusFilter) {
    if (nextStatus === statusFilter) return
    setStatusFilter(nextStatus)
    setPage(1)
    triggerQuery({
      search: activeSearch,
      status: nextStatus,
      sort: sortOption,
      page: 1,
    })
  }

  function handleSortChange(nextSort: ManagerSortOption) {
    if (nextSort === sortOption) return
    setSortOption(nextSort)
    setPage(1)
    triggerQuery({
      search: activeSearch,
      status: statusFilter,
      sort: nextSort,
      page: 1,
    })
  }

  function handlePageChange(nextPage: number) {
    if (!data) return
    const clamped = Math.max(1, Math.min(nextPage, data.pagination.totalPages))
    if (clamped === page) return
    setPage(clamped)
    triggerQuery({
      search: activeSearch,
      status: statusFilter,
      sort: sortOption,
      page: clamped,
    })
  }

  function handleResetFilters() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
    setSearchInput("")
    setActiveSearch("")
    setStatusFilter("all")
    setSortOption("recent")
    setPage(1)
    triggerQuery({
      search: "",
      status: "all",
      sort: "recent",
      page: 1,
    })
  }

  function handleRefresh() {
    if (!data) setIsInitialLoading(true)
    triggerQuery({
      search: activeSearch,
      status: statusFilter,
      sort: sortOption,
      page,
    })
  }

  async function handleSuspendConfirm(
    managerId: string,
    payload: ManagerSuspensionPayload
  ) {
    const result = await updateManagerSuspension(managerId, payload)
    const pkgWord = result.affectedPackageCount === 1 ? "package is" : "packages are"
    if (payload.action === "suspend") {
      const durationText =
        payload.type === "lifetime"
          ? "for lifetime"
          : `for ${payload.days} ${payload.days === 1 ? "day" : "days"}`
      toast.success(
        `${result.manager.name} suspended ${durationText}. ${result.affectedPackageCount} ${pkgWord} now hidden from the site.`
      )
    }
    triggerQuery({
      search: activeSearch,
      status: statusFilter,
      sort: sortOption,
      page,
    })
  }

  async function handleUnsuspend(manager: AdminManagerRecord) {
    setRestoringId(manager.id)
    try {
      const result = await updateManagerSuspension(manager.id, {
        action: "unsuspend",
      })
      const pkgWord =
        result.affectedPackageCount === 1 ? "package is" : "packages are"
      toast.success(
        `${result.manager.name} is active again. ${result.affectedPackageCount} ${pkgWord} visible on the site.`
      )
      triggerQuery({
        search: activeSearch,
        status: statusFilter,
        sort: sortOption,
        page,
      })
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not restore this manager"
      )
    } finally {
      setRestoringId(null)
    }
  }

  const stats = data?.stats
  const managers = data?.managers ?? []
  const pagination = data?.pagination
  const hasActiveFilters =
    Boolean(activeSearch) || statusFilter !== "all" || sortOption !== "recent"

  const rangeStart =
    pagination && pagination.total > 0
      ? (pagination.page - 1) * pagination.limit + 1
      : 0
  const rangeEnd = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-20 -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.24),transparent_68%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.18),transparent_68%)]"
        />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
              <UserCog
                className="size-3.5 text-[var(--feastora-accent-bright)]"
                aria-hidden="true"
              />
              Admin console · Partner access control
            </div>

            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              Catering{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                managers
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Review every manager account, track their live package counts, and
              suspend accounts temporarily or permanently — suspended managers’
              packages are hidden automatically from the site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setAddManagerOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/[0.12] px-4 text-xs font-bold text-white transition hover:border-white/35 hover:bg-white/[0.18]"
            >
              <UserPlus className="size-3.5" aria-hidden="true" />
              Add manager
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isInitialLoading || isFetching}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  (isInitialLoading || isFetching) && "animate-spin"
                )}
                aria-hidden="true"
              />
              {isFetching ? "Updating..." : "Refresh"}
            </button>
            <Link
              href="/dashboard/admin"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to overview
            </Link>
          </div>
        </div>
      </motion.section>

      {isInitialLoading ? (
        <ManagersSkeleton />
      ) : error && !data ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-[22px] border border-[#f3c9c2] bg-white p-6 shadow-[0_8px_24px_rgba(16,24,39,0.04)] sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0ed] text-[#b43e2d]">
              <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                Could not load managers
              </p>
              <p className="mt-1 text-xs text-[var(--feastora-muted)]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : stats ? (
        <>
          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#f3c9c2] bg-[#fff5f2] px-4 py-3 text-xs text-[#b43e2d]"
            >
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                {error}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                className="shrink-0 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.38 }}
              className="relative overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#17263a_0%,#101827_100%)] p-5 text-white shadow-[0_14px_34px_rgba(16,24,39,0.2)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.26),transparent_68%)]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white/70">
                    Total managers
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold tabular-nums">
                    {stats.total.toLocaleString("en-BD")}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7ef0dd]">
                  <UsersRound className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="relative mt-4 text-[11px] font-medium text-white/60 tabular-nums">
                {stats.active.toLocaleString("en-BD")} active ·{" "}
                {stats.suspended.toLocaleString("en-BD")} suspended
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.38,
                delay: prefersReducedMotion ? 0 : 0.05,
              }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Active accounts
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.active.toLocaleString("en-BD")}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)] tabular-nums">
                Packages visible on public site
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.38,
                delay: prefersReducedMotion ? 0 : 0.1,
              }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Suspended
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.suspended.toLocaleString("en-BD")}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0ed] text-[#b43e2d]">
                  <ShieldAlert className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)] tabular-nums">
                {stats.temporarySuspended} temporary · {stats.lifetimeSuspended}{" "}
                lifetime
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.38,
                delay: prefersReducedMotion ? 0 : 0.15,
              }}
              className="rounded-[20px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--feastora-muted)]">
                    Manager packages
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.totalPackages.toLocaleString("en-BD")}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fdf3e3] text-[#8a5912]">
                  <Package className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)] tabular-nums">
                {stats.hiddenPackages > 0 ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#b43e2d]">
                    <EyeOff className="size-3" aria-hidden="true" />
                    {stats.hiddenPackages} hidden due to suspension
                  </span>
                ) : (
                  "All packages currently visible"
                )}
              </p>
            </motion.div>
          </div>

          <motion.section
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.42,
              delay: prefersReducedMotion ? 0 : 0.16,
            }}
            className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <form
                onSubmit={handleSearchSubmit}
                className="relative w-full lg:max-w-md"
              >
                {isFetching ? (
                  <LoaderCircle
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 animate-spin text-[var(--feastora-accent)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--feastora-muted)]"
                    aria-hidden="true"
                  />
                )}
                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder="Search by name, email, phone, or location..."
                  aria-label="Search managers on server"
                  className="h-11 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-10 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[var(--feastora-muted)] hover:bg-[var(--feastora-paper-soft)] hover:text-[var(--feastora-ink)]"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </form>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="tablist"
                  aria-label="Filter managers by status"
                  className="inline-flex rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-1"
                >
                  {STATUS_TABS.map((tab) => {
                    const active = statusFilter === tab.value
                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleStatusChange(tab.value)}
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
                  value={sortOption}
                  onChange={(event) =>
                    handleSortChange(event.target.value as ManagerSortOption)
                  }
                  aria-label="Sort managers"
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

            {managers.length ? (
              <>
                <div
                  className={cn(
                    "mt-6 hidden overflow-x-auto transition-opacity duration-200 lg:block",
                    isFetching && "opacity-60"
                  )}
                >
                  <table className="w-full min-w-[900px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--feastora-border)] text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                        <th className="pr-4 pb-3">Manager</th>
                        <th className="px-4 pb-3">Contact</th>
                        <th className="px-4 pb-3 text-center">Packages</th>
                        <th className="px-4 pb-3 text-center">Bookings</th>
                        <th className="px-4 pb-3">Access status</th>
                        <th className="pl-4 pb-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--feastora-border)]/65 text-xs">
                      {managers.map((manager) => {
                        const isSuspended = manager.suspension.active
                        const isLifetime =
                          isSuspended && manager.suspension.type === "lifetime"
                        const isRestoring = restoringId === manager.id

                        return (
                          <tr
                            key={manager.id}
                            className="transition-colors hover:bg-[var(--feastora-paper)]/75"
                          >
                            <td className="py-4 pr-4">
                              <div className="flex items-center gap-3">
                                <ProfileAvatar
                                  imageUrl={manager.image}
                                  initial={getInitials(manager.name)}
                                  className="size-10 shrink-0 text-xs"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                                    {manager.name}
                                  </p>
                                  <p className="mt-0.5 truncate text-[11px] text-[var(--feastora-muted)]">
                                    Joined {formatDate(manager.createdAt)}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <p className="truncate font-medium text-[var(--feastora-ink-soft)]">
                                {manager.email || "—"}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--feastora-muted)]">
                                {manager.phoneNumber && (
                                  <span className="inline-flex items-center gap-1">
                                    <Phone className="size-3" aria-hidden="true" />
                                    {manager.phoneNumber}
                                  </span>
                                )}
                                {manager.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="size-3" aria-hidden="true" />
                                    {manager.location}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-4 text-center">
                              <div className="inline-flex flex-col items-center gap-1">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tabular-nums",
                                    isSuspended && manager.packageCount > 0
                                      ? "bg-[#fff0ed] text-[#b43e2d] ring-1 ring-[#ff6b57]/30"
                                      : "bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink)]"
                                  )}
                                >
                                  <Package
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  {manager.packageCount}
                                </span>
                                {isSuspended && manager.packageCount > 0 && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#b43e2d]">
                                    <EyeOff
                                      className="size-2.5"
                                      aria-hidden="true"
                                    />
                                    Hidden
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-4 text-center font-semibold text-[var(--feastora-ink-soft)] tabular-nums">
                              {manager.bookingCount.toLocaleString("en-BD")}
                            </td>

                            <td className="px-4 py-4">
                              {isLifetime ? (
                                <div>
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-[11px] font-bold text-[#b91c1c] ring-1 ring-[#f87171]/40">
                                    <Ban className="size-3" aria-hidden="true" />
                                    Lifetime suspended
                                  </span>
                                  {manager.suspension.reason && (
                                    <p className="mt-1 max-w-[200px] truncate text-[11px] text-[var(--feastora-muted)]">
                                      {manager.suspension.reason}
                                    </p>
                                  )}
                                </div>
                              ) : isSuspended ? (
                                <div>
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff5f2] px-2.5 py-1 text-[11px] font-bold text-[#b43e2d] ring-1 ring-[#ff6b57]/35">
                                    <CalendarClock
                                      className="size-3"
                                      aria-hidden="true"
                                    />
                                    Suspended ·{" "}
                                    {manager.suspension.remainingDays}{" "}
                                    {manager.suspension.remainingDays === 1
                                      ? "day"
                                      : "days"}{" "}
                                    left
                                  </span>
                                  <p className="mt-1 text-[11px] text-[var(--feastora-muted)]">
                                    Until {formatDate(manager.suspension.until)}
                                    {manager.suspension.reason
                                      ? ` · ${manager.suspension.reason}`
                                      : ""}
                                  </p>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e4f7f3] px-2.5 py-1 text-[11px] font-bold text-[#0f6457] ring-1 ring-[#3bcbb5]/30">
                                  <span className="size-1.5 rounded-full bg-[#1ca992]" />
                                  Active
                                </span>
                              )}
                            </td>

                            <td className="py-4 pl-4 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDetailsManagerId(manager.id)
                                  }
                                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 text-[11px] font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                                >
                                  <Eye className="size-3" aria-hidden="true" />
                                  Details
                                </button>
                                {isSuspended ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedManager(manager)
                                      }
                                      disabled={isRestoring}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-white px-3 text-[11px] font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)] disabled:opacity-50"
                                    >
                                      Modify
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleUnsuspend(manager)
                                      }
                                      disabled={isRestoring}
                                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#0f6457] px-3.5 text-[11px] font-bold text-white transition hover:bg-[#0d5449] disabled:opacity-60"
                                    >
                                      {isRestoring ? (
                                        <LoaderCircle
                                          className="size-3 animate-spin"
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <RotateCcw
                                          className="size-3"
                                          aria-hidden="true"
                                        />
                                      )}
                                      Unsuspend
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedManager(manager)}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#f3c9c2] bg-[#fff5f2] px-3.5 text-[11px] font-bold text-[#b43e2d] transition hover:border-[#ff6b57] hover:bg-[#ff6b57] hover:text-[var(--feastora-night)]"
                                  >
                                    <ShieldAlert
                                      className="size-3.5"
                                      aria-hidden="true"
                                    />
                                    Suspend
                                  </button>
                                )}
                              </div>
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
                  {managers.map((manager) => {
                    const isSuspended = manager.suspension.active
                    const isLifetime =
                      isSuspended && manager.suspension.type === "lifetime"
                    const isRestoring = restoringId === manager.id

                    return (
                      <div
                        key={manager.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <ProfileAvatar
                                imageUrl={manager.image}
                                initial={getInitials(manager.name)}
                                className="size-10 shrink-0 text-xs"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                                  {manager.name}
                                </p>
                                <p className="truncate text-[11px] text-[var(--feastora-muted)]">
                                  {manager.email}
                                </p>
                              </div>
                            </div>

                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                isLifetime
                                  ? "bg-[#fef2f2] text-[#b91c1c]"
                                  : isSuspended
                                    ? "bg-[#fff5f2] text-[#b43e2d]"
                                    : "bg-[#e4f7f3] text-[#0f6457]"
                              )}
                            >
                              {isLifetime
                                ? "Lifetime"
                                : isSuspended
                                  ? `${manager.suspension.remainingDays}d left`
                                  : "Active"}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="rounded-xl border border-[var(--feastora-border)] bg-white px-3 py-2">
                              <p className="text-[10px] font-semibold text-[var(--feastora-muted)] uppercase">
                                Packages
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                                {manager.packageCount}
                                {isSuspended && manager.packageCount > 0 && (
                                  <span className="text-[10px] font-semibold text-[#b43e2d]">
                                    (hidden)
                                  </span>
                                )}
                              </p>
                            </div>
                            <div className="rounded-xl border border-[var(--feastora-border)] bg-white px-3 py-2">
                              <p className="text-[10px] font-semibold text-[var(--feastora-muted)] uppercase">
                                Bookings
                              </p>
                              <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                                {manager.bookingCount}
                              </p>
                            </div>
                          </div>

                          {isSuspended && (
                            <p className="text-[11px] text-[var(--feastora-muted)]">
                              {isLifetime
                                ? "Permanently suspended until restored."
                                : `Suspended until ${formatDate(manager.suspension.until)}.`}
                              {manager.suspension.reason
                                ? ` Reason: ${manager.suspension.reason}`
                                : ""}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailsManagerId(manager.id)}
                            className="inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 text-xs font-semibold text-[var(--feastora-ink-soft)]"
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Details
                          </button>
                          {isSuspended ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setSelectedManager(manager)}
                                disabled={isRestoring}
                                className="inline-flex h-9 flex-1 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-xs font-semibold text-[var(--feastora-ink-soft)] disabled:opacity-50"
                              >
                                Modify
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleUnsuspend(manager)}
                                disabled={isRestoring}
                                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0f6457] text-xs font-bold text-white disabled:opacity-60"
                              >
                                <RotateCcw
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Unsuspend
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedManager(manager)}
                              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#f3c9c2] bg-[#fff5f2] text-xs font-bold text-[#b43e2d]"
                            >
                              <ShieldAlert
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Suspend manager
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {pagination && (
                  <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[var(--feastora-border)] pt-5 text-xs text-[var(--feastora-muted)] sm:flex-row">
                    <p className="tabular-nums">
                      Showing{" "}
                      <strong className="text-[var(--feastora-ink)]">
                        {rangeStart}–{rangeEnd}
                      </strong>{" "}
                      of{" "}
                      <strong className="text-[var(--feastora-ink)]">
                        {pagination.total}
                      </strong>{" "}
                      {pagination.total === 1 ? "manager" : "managers"}
                      {activeSearch ? ` for "${activeSearch}"` : ""}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={pagination.page <= 1 || isFetching}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="size-3.5" aria-hidden="true" />
                        Prev
                      </button>
                      <span className="px-2 font-semibold text-[var(--feastora-ink)] tabular-nums">
                        {pagination.page} / {pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={
                          pagination.page >= pagination.totalPages || isFetching
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Next
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-14 text-center">
                <UserCog
                  className="size-7 text-[var(--feastora-muted)]/60"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
                  {hasActiveFilters
                    ? "No managers match your filters"
                    : "No catering managers yet"}
                </p>
                <p className="mt-1 max-w-sm text-xs text-[var(--feastora-muted)]">
                  {hasActiveFilters
                    ? "Try a different search query or clear the active status filter."
                    : "Accounts assigned the manager role will appear here."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 rounded-full bg-[var(--feastora-night)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            )}
          </motion.section>
        </>
      ) : null}

      <SuspendManagerDialog
        manager={selectedManager}
        onOpenChange={(open) => {
          if (!open) setSelectedManager(null)
        }}
        onConfirm={handleSuspendConfirm}
      />
      <ManagerDetailsDialog
        managerId={detailsManagerId}
        onOpenChange={(open) => {
          if (!open) setDetailsManagerId(null)
        }}
      />
      <AddManagerDialog
        open={addManagerOpen}
        onOpenChange={setAddManagerOpen}
        onSuccess={handleRefresh}
      />
    </div>
  )
}
