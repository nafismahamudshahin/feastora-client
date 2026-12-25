"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  CircleDollarSign,
  CreditCard,
  Download,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import {
  fetchAdminTransactions,
  type AdminTransactionsResponse,
} from "@/lib/admin/console-api"
import { cn } from "@/lib/shared/utils"

import {
  TRANSACTION_STATUS_META,
  formatBdt,
  formatCompactBdt,
  formatMethodLabel,
  formatShortDate,
  getInitials,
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
  { value: "paid", label: "Paid" },
  { value: "manual_pending", label: "Awaiting review" },
  { value: "checkout_pending", label: "Checkout pending" },
  { value: "due", label: "Due" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
  { value: "cancelled", label: "Cancelled" },
] as const

const METHOD_OPTIONS = [
  { value: "all", label: "All gateways" },
  { value: "stripe", label: "Stripe" },
  { value: "sslcommerz", label: "SSLCommerz" },
  { value: "manual", label: "Manual" },
] as const

const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "amount-high", label: "Highest amount" },
  { value: "amount-low", label: "Lowest amount" },
] as const

const PAGE_LIMIT = 12

function escapeCsvCell(value: string | number | null) {
  const str = String(value ?? "")
  return `"${str.replaceAll('"', '""')}"`
}

export function AdminTransactionsPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminTransactionsResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [method, setMethod] = useState("all")
  const [sort, setSort] = useState("recent")
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      status: string
      method: string
      sort: string
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchAdminTransactions(
        { ...params, limit: PAGE_LIMIT },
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
              : "Could not load transactions"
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
      method: "all",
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
      method: string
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
      triggerQuery({ search: trimmed, status, method, sort, page: 1 })
    }, 300)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    setPage(1)
    triggerQuery({ search: trimmed, status, method, sort, page: 1 })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setPage(1)
    triggerQuery({ search: "", status, method, sort, page: 1 })
  }

  function handleReset() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setStatus("all")
    setMethod("all")
    setSort("recent")
    setPage(1)
    triggerQuery({
      search: "",
      status: "all",
      method: "all",
      sort: "recent",
      page: 1,
    })
  }

  function handleExportCsv() {
    const rows = data?.transactions ?? []
    if (!rows.length) {
      toast.info("No transactions to export on this page.")
      return
    }
    const header = [
      "Reference",
      "Customer",
      "Email",
      "Package",
      "Gateway",
      "Provider Reference",
      "Date",
      "Amount (BDT)",
      "Status",
    ]
    const csvLines = [
      header.map(escapeCsvCell).join(","),
      ...rows.map((item) =>
        [
          item.id,
          item.customer,
          item.customerEmail,
          item.packageName,
          formatMethodLabel(item.method),
          item.providerReference ?? "",
          formatShortDate(item.date),
          item.amountBdt,
          item.status,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ]
    const blob = new Blob([csvLines.join("\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `feastora-transactions-page-${page}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${rows.length} transactions to CSV.`)
  }

  const stats = data?.stats
  const transactions = data?.transactions ?? []
  const pagination = data?.pagination
  const hasFilters =
    Boolean(activeSearch) ||
    status !== "all" ||
    method !== "all" ||
    sort !== "recent"

  return (
    <div className="space-y-6 sm:space-y-7">
      <AdminHeroBanner
        eyebrow="Admin console · Financial ledger"
        title="Platform"
        accent="transactions"
        description="Audit every Stripe, SSLCommerz, and manual payment with provider references, settlement health, and CSV export."
        icon={CreditCard}
        isBusy={isInitialLoading || isFetching}
        onRefresh={() =>
          triggerQuery({ search: activeSearch, status, method, sort, page })
        }
        extraAction={
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!transactions.length}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Export CSV
          </button>
        }
      />

      {isInitialLoading ? (
        <AdminConsoleSkeleton />
      ) : error && !data ? (
        <AdminErrorState
          title="Could not load transactions"
          message={error}
          onRetry={() => {
            setIsInitialLoading(true)
            void runFetch({
              search: activeSearch,
              status,
              method,
              sort,
              page,
            })
          }}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total collected"
              value={formatCompactBdt(stats.totalCollectedBdt)}
              hint="Verified paid booking volume"
              icon={CircleDollarSign}
              iconClass="bg-white/10 text-[#7ef0dd]"
              featured
              index={0}
            />
            <AdminStatCard
              label="Pending collection"
              value={formatCompactBdt(stats.pendingCollectionBdt)}
              hint="Due or pending on completed events"
              icon={Wallet}
              iconClass="bg-[#fff0ed] text-[#b43e2d]"
              index={1}
            />
            <AdminStatCard
              label="Awaiting review"
              value={stats.manualPendingCount.toLocaleString("en-BD")}
              hint="Manual payments pending confirmation"
              icon={AlertCircle}
              iconClass="bg-[#fdf3e3] text-[#8a5912]"
              index={2}
            />
            <AdminStatCard
              label="Avg transaction"
              value={formatCompactBdt(stats.averageTransactionBdt)}
              hint="Per verified paid booking"
              icon={TrendingUp}
              iconClass="bg-[var(--feastora-mint-tint)] text-[#0f6457]"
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
                placeholder="Search TXN ID, customer, package, or ref..."
                ariaLabel="Search transactions on server"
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
                      method,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by payment status"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <select
                  value={method}
                  onChange={(event) => {
                    const nextMethod = event.target.value
                    setMethod(nextMethod)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      method: nextMethod,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by gateway"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {METHOD_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <select
                  value={sort}
                  onChange={(event) => {
                    const nextSort = event.target.value
                    setSort(nextSort)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      status,
                      method,
                      sort: nextSort,
                      page: 1,
                    })
                  }}
                  aria-label="Sort transactions"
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

            {transactions.length ? (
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
                        <th className="pr-4 pb-3">Reference</th>
                        <th className="px-4 pb-3">Customer</th>
                        <th className="px-4 pb-3">Package</th>
                        <th className="px-4 pb-3">Gateway</th>
                        <th className="px-4 pb-3">Date</th>
                        <th className="px-4 pb-3 text-right">Amount</th>
                        <th className="pl-4 pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--feastora-border)]/65 text-xs">
                      {transactions.map((item) => {
                        const statusMeta =
                          TRANSACTION_STATUS_META[item.status] ??
                          TRANSACTION_STATUS_META.Pending

                        return (
                          <tr
                            key={item.bookingId}
                            className="transition-colors hover:bg-[var(--feastora-paper)]/75"
                          >
                            <td className="py-4 pr-4">
                              <p className="font-mono text-[11px] font-semibold text-[var(--feastora-ink)]">
                                {item.id}
                              </p>
                              {item.providerReference && (
                                <p className="mt-0.5 max-w-[160px] truncate font-mono text-[10px] text-[var(--feastora-muted)]">
                                  {item.providerReference}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2.5">
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--feastora-paper-soft)] text-[10px] font-bold text-[var(--feastora-ink-soft)]">
                                  {getInitials(item.customer)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-[var(--feastora-ink)]">
                                    {item.customer}
                                  </p>
                                  {item.customerEmail && (
                                    <p className="truncate text-[10px] text-[var(--feastora-muted)]">
                                      {item.customerEmail}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <p className="max-w-[200px] truncate font-medium text-[var(--feastora-ink-soft)]">
                                {item.packageName}
                              </p>
                              {(item.category || item.guestCount) && (
                                <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                                  {[
                                    item.category,
                                    item.guestCount
                                      ? `${item.guestCount} guests`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex rounded-lg border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--feastora-ink-soft)]">
                                {formatMethodLabel(item.method)}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-[var(--feastora-muted)] tabular-nums">
                              {formatShortDate(item.date)}
                            </td>
                            <td className="px-4 py-4 text-right font-bold text-[var(--feastora-ink)] tabular-nums">
                              {formatBdt(item.amountBdt)}
                            </td>
                            <td className="py-4 pl-4 text-right">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap",
                                  statusMeta.badge
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full",
                                    statusMeta.dot
                                  )}
                                />
                                {item.status}
                              </span>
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
                  {transactions.map((item) => {
                    const statusMeta =
                      TRANSACTION_STATUS_META[item.status] ??
                      TRANSACTION_STATUS_META.Pending

                    return (
                      <div
                        key={item.bookingId}
                        className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-bold text-[var(--feastora-muted)]">
                              {item.id}
                            </p>
                            <p className="mt-0.5 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                              {item.customer}
                            </p>
                            <p className="truncate text-xs text-[var(--feastora-muted)]">
                              {item.packageName}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                              statusMeta.badge
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                statusMeta.dot
                              )}
                            />
                            {item.status}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-[var(--feastora-muted)]">
                            {formatMethodLabel(item.method)} ·{" "}
                            {formatShortDate(item.date)}
                          </span>
                          <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatBdt(item.amountBdt)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {pagination && (
                  <AdminPaginationBar
                    pagination={pagination}
                    noun={["transaction", "transactions"]}
                    activeSearch={activeSearch}
                    isFetching={isFetching}
                    onPageChange={(nextPage) => {
                      setPage(nextPage)
                      triggerQuery({
                        search: activeSearch,
                        status,
                        method,
                        sort,
                        page: nextPage,
                      })
                    }}
                  />
                )}
              </>
            ) : (
              <AdminEmptyState
                icon={CreditCard}
                title={
                  hasFilters
                    ? "No transactions match your filters"
                    : "No transactions yet"
                }
                description={
                  hasFilters
                    ? "Try a different search query or reset your active filters."
                    : "Transactions from Stripe, SSLCommerz, and manual payments will appear here."
                }
                onReset={hasFilters ? handleReset : undefined}
              />
            )}
          </motion.section>
        </>
      ) : null}
    </div>
  )
}
