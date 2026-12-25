"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CircleDollarSign,
  CreditCard,
  Download,
  LoaderCircle,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  TRANSACTION_STATUS_META,
  formatBdt,
  formatCompactBdt,
  formatMethodLabel,
  formatShortDate,
  getInitials,
} from "@/components/admin/overview/format"
import type { TransactionStatus } from "@/lib/admin/overview-api"
import { MANUAL_CHANNEL_LABELS } from "@/components/customer/manual-payment-modal"
import {
  fetchManagerBookings,
  updateManagerManualPayment,
} from "@/lib/manager/bookings-api"
import type { CateringBooking } from "@/lib/shared/booking-types"
import { cn } from "@/lib/shared/utils"

type PaymentFilter =
  | "all"
  | "manual_pending"
  | "paid"
  | "due"
  | "checkout_pending"
  | "not_due"

const PAYMENT_TABS: { value: PaymentFilter; label: string }[] = [
  { value: "all", label: "All records" },
  { value: "manual_pending", label: "Needs review" },
  { value: "paid", label: "Paid" },
  { value: "due", label: "Due" },
  { value: "checkout_pending", label: "Checkout" },
]

function mapDisplayStatus(booking: CateringBooking): TransactionStatus {
  if (booking.status === "cancelled") return "Cancelled"
  const s = booking.payment.status
  if (s === "paid") return "Paid"
  if (s === "manual_pending") return "Awaiting Review"
  if (s === "checkout_pending") return "Checkout"
  if (s === "due") return "Due"
  return "Pending"
}

function escapeCsvCell(value: string | number | null) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`
}

function PaymentsSkeleton() {
  return (
    <div role="status" aria-label="Loading payments" className="space-y-6">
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

export function ManagerPaymentsPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [bookings, setBookings] = useState<CateringBooking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<PaymentFilter>("all")
  const [search, setSearch] = useState("")
  const [workingId, setWorkingId] = useState<string | null>(null)

  const loadPayments = useCallback(async (isInitial = false) => {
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
          : "Could not load payment records"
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
            : "Could not load payment records"
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleManualPayment(
    bookingId: string,
    action: "confirm" | "reject"
  ) {
    setWorkingId(bookingId)
    try {
      const updated = await updateManagerManualPayment(bookingId, action)
      setBookings((current) =>
        current.map((item) => (item.id === bookingId ? updated : item))
      )
      toast.success(
        action === "confirm"
          ? "Manual payment confirmed as paid!"
          : "Manual payment request declined."
      )
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update payment"
      )
    } finally {
      setWorkingId(null)
    }
  }

  const stats = useMemo(() => {
    let paidPaisa = 0
    let paidCount = 0
    let pendingPaisa = 0
    let manualPendingCount = 0
    let methodStripe = 0
    let methodSsl = 0
    let methodManual = 0

    for (const b of bookings) {
      if (b.payment.status === "paid") {
        paidPaisa += b.totalAmountInPaisa
        paidCount += 1
        if (b.payment.method === "stripe") methodStripe += b.totalAmountInPaisa
        else if (b.payment.method === "sslcommerz") {
          methodSsl += b.totalAmountInPaisa
        } else if (b.payment.method === "manual") {
          methodManual += b.totalAmountInPaisa
        }
      }
      if (
        b.status === "completed" &&
        ["due", "manual_pending", "checkout_pending"].includes(b.payment.status)
      ) {
        pendingPaisa += b.totalAmountInPaisa
      }
      if (b.status === "completed" && b.payment.status === "manual_pending") {
        manualPendingCount += 1
      }
    }

    return {
      totalEarnedBdt: Math.round(paidPaisa / 100),
      pendingBdt: Math.round(pendingPaisa / 100),
      manualPendingCount,
      paidCount,
      avgPaidBdt: paidCount > 0 ? Math.round(paidPaisa / 100 / paidCount) : 0,
      gateways: [
        { key: "stripe", label: "Stripe", amount: Math.round(methodStripe / 100), color: "#5b83d7" },
        { key: "sslcommerz", label: "SSLCommerz", amount: Math.round(methodSsl / 100), color: "#3bcbb5" },
        { key: "manual", label: "Manual", amount: Math.round(methodManual / 100), color: "#e0a14a" },
      ].filter((g) => g.amount > 0),
    }
  }, [bookings])

  const manualQueue = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "completed" && b.payment.status === "manual_pending"
      ),
    [bookings]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return bookings
      .filter((item) => {
        if (filter !== "all" && item.payment.status !== filter) return false
        if (!q) return true
        const ref = `PAY-${item.id.slice(-8).toUpperCase()}`
        return (
          ref.toLowerCase().includes(q) ||
          item.customer.name.toLowerCase().includes(q) ||
          item.customer.email.toLowerCase().includes(q) ||
          item.package.name.toLowerCase().includes(q) ||
          (item.payment.method ?? "").toLowerCase().includes(q)
        )
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )
  }, [bookings, filter, search])

  function handleExportCsv() {
    if (!filtered.length) {
      toast.info("No payment records to export.")
      return
    }
    const header = [
      "Reference",
      "Customer",
      "Package",
      "Method",
      "Event Date",
      "Amount (BDT)",
      "Status",
    ]
    const lines = [
      header.map(escapeCsvCell).join(","),
      ...filtered.map((item) =>
        [
          `PAY-${item.id.slice(-8).toUpperCase()}`,
          item.customer.name,
          item.package.name,
          formatMethodLabel(item.payment.method ?? "Unselected"),
          formatShortDate(item.eventDate),
          Math.round(item.totalAmountInPaisa / 100),
          mapDisplayStatus(item),
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ]
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "feastora-manager-payments.csv"
    link.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} payment records to CSV.`)
  }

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
          className="pointer-events-none absolute -top-28 -right-20 -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.24),transparent_68%)]"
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
              <CreditCard
                className="size-3.5 text-[var(--feastora-accent-bright)]"
                aria-hidden="true"
              />
              Manager workspace · Payouts &amp; settlements
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              Earnings &amp;{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                payments
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Track verified payouts from Stripe and SSLCommerz, approve manual
              payment confirmations, and export your ledger.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!filtered.length}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:opacity-50"
            >
              <Download className="size-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void loadPayments(false)}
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
        <PaymentsSkeleton />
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
            onClick={() => void loadPayments(true)}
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
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.28),transparent_68%)]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white/70">
                    Total earned
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold tabular-nums">
                    {formatCompactBdt(stats.totalEarnedBdt)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-[#7ef0dd]">
                  <CircleDollarSign className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="relative mt-4 text-[11px] font-medium text-white/60 tabular-nums">
                {stats.paidCount} verified paid{" "}
                {stats.paidCount === 1 ? "booking" : "bookings"}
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
                    Awaiting payment
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {formatCompactBdt(stats.pendingBdt)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff0ed] text-[#b43e2d]">
                  <Wallet className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Due on completed events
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
                    Manual reviews
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {stats.manualPendingCount}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#fdf3e3] text-[#8a5912]">
                  <AlertCircle className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Confirm after receiving cash/transfer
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
                    Avg paid booking
                  </p>
                  <p className="mt-3 font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {formatCompactBdt(stats.avgPaidBdt)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#0f6457]">
                  <TrendingUp className="size-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[11px] font-medium text-[var(--feastora-muted)]">
                Per settled catering event
              </p>
            </motion.div>
          </div>

          {manualQueue.length > 0 && (
            <motion.section
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[22px] border border-[#f5d5a6] bg-[linear-gradient(120deg,#fff9ef_0%,#ffffff_100%)] p-5 shadow-[0_10px_28px_rgba(224,161,74,0.12)] sm:p-6"
            >
              <h2 className="font-serif text-lg font-semibold text-[#6e460d]">
                Manual payments awaiting your confirmation
              </h2>
              <div className="mt-4 space-y-3">
                {manualQueue.map((item) => {
                  const isBusy = workingId === item.id
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#f0dfc2] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                          {item.customer.name} · {item.package.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--feastora-muted)] tabular-nums">
                          {formatBdt(
                            Math.round(item.totalAmountInPaisa / 100)
                          )}{" "}
                          · Event {formatShortDate(item.eventDate)}
                        </p>
                        {item.payment.manualDetails && (
                          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#6e460d]">
                            <span className="rounded-md bg-[#fdf3e3] px-1.5 py-0.5 text-[10px] font-bold">
                              {MANUAL_CHANNEL_LABELS[
                                item.payment.manualDetails.channel
                              ] ?? item.payment.manualDetails.channel}
                            </span>
                            <span>{item.payment.manualDetails.senderName}</span>
                            {item.payment.manualDetails.senderNumber && (
                              <span className="font-mono">
                                · {item.payment.manualDetails.senderNumber}
                              </span>
                            )}
                            {item.payment.manualDetails.transactionId && (
                              <span className="font-mono font-bold">
                                · TrxID: {item.payment.manualDetails.transactionId}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleManualPayment(item.id, "reject")
                          }
                          className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b91c1c] disabled:opacity-50"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleManualPayment(item.id, "confirm")
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0f6457] px-4 text-xs font-bold text-white hover:bg-[#0c5247] disabled:opacity-60"
                        >
                          {isBusy ? (
                            <LoaderCircle
                              className="size-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Check className="size-3.5" aria-hidden="true" />
                          )}
                          Confirm paid
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </motion.section>
          )}

          {stats.gateways.length > 0 && (
            <section className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)]">
                  Revenue by payment gateway
                </h2>
                <span className="text-xs font-semibold text-[var(--feastora-muted)] tabular-nums">
                  {formatBdt(stats.totalEarnedBdt)} total
                </span>
              </div>
              <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[var(--feastora-paper-soft)]">
                {stats.gateways.map((g) => (
                  <div
                    key={g.key}
                    style={{
                      width: `${Math.max(5, (g.amount / Math.max(stats.totalEarnedBdt, 1)) * 100)}%`,
                      backgroundColor: g.color,
                    }}
                    title={`${g.label}: ${formatBdt(g.amount)}`}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                  />
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {stats.gateways.map((g) => (
                  <div
                    key={g.key}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 py-1.5 text-xs"
                  >
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                    <span className="font-semibold text-[var(--feastora-ink)]">
                      {g.label}
                    </span>
                    <span className="text-[var(--feastora-muted)] tabular-nums">
                      {formatCompactBdt(g.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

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
                  placeholder="Search reference, customer, or package..."
                  aria-label="Search payment records"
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
                aria-label="Filter payment status"
                className="flex flex-wrap gap-1.5"
              >
                {PAYMENT_TABS.map((item) => {
                  const active = filter === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item.value)}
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

            {filtered.length ? (
              <>
                <div className="mt-6 hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[820px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--feastora-border)] text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                        <th className="pr-4 pb-3">Reference</th>
                        <th className="px-4 pb-3">Customer</th>
                        <th className="px-4 pb-3">Package</th>
                        <th className="px-4 pb-3">Method</th>
                        <th className="px-4 pb-3">Event date</th>
                        <th className="px-4 pb-3 text-right">Amount</th>
                        <th className="pl-4 pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--feastora-border)]/65 text-xs">
                      {filtered.map((item) => {
                        const displayStatus = mapDisplayStatus(item)
                        const statusMeta =
                          TRANSACTION_STATUS_META[displayStatus] ??
                          TRANSACTION_STATUS_META.Pending

                        return (
                          <tr
                            key={item.id}
                            className="transition-colors hover:bg-[var(--feastora-paper)]/75"
                          >
                            <td className="py-4 pr-4 font-mono text-[11px] font-semibold text-[var(--feastora-ink)]">
                              PAY-{item.id.slice(-8).toUpperCase()}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2.5">
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--feastora-paper-soft)] text-[10px] font-bold text-[var(--feastora-ink-soft)]">
                                  {getInitials(item.customer.name)}
                                </span>
                                <span className="font-medium text-[var(--feastora-ink)]">
                                  {item.customer.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <p className="max-w-[210px] truncate font-medium text-[var(--feastora-ink-soft)]">
                                {item.package.name}
                              </p>
                              <p className="text-[11px] text-[var(--feastora-muted)]">
                                {item.guestCount} guests
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <span className="inline-flex rounded-lg border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--feastora-ink-soft)]">
                                {formatMethodLabel(
                                  item.payment.method ?? "Unselected"
                                )}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-[var(--feastora-muted)] tabular-nums">
                              {formatShortDate(item.eventDate)}
                            </td>
                            <td className="px-4 py-4 text-right font-bold text-[var(--feastora-ink)] tabular-nums">
                              {formatBdt(
                                Math.round(item.totalAmountInPaisa / 100)
                              )}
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
                                {displayStatus}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:hidden">
                  {filtered.map((item) => {
                    const displayStatus = mapDisplayStatus(item)
                    const statusMeta =
                      TRANSACTION_STATUS_META[displayStatus] ??
                      TRANSACTION_STATUS_META.Pending

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-bold text-[var(--feastora-muted)]">
                              PAY-{item.id.slice(-8).toUpperCase()}
                            </p>
                            <p className="mt-0.5 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                              {item.customer.name}
                            </p>
                            <p className="truncate text-xs text-[var(--feastora-muted)]">
                              {item.package.name}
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
                            {displayStatus}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-[var(--feastora-muted)]">
                            {formatMethodLabel(
                              item.payment.method ?? "Unselected"
                            )}{" "}
                            · {formatShortDate(item.eventDate)}
                          </span>
                          <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatBdt(
                              Math.round(item.totalAmountInPaisa / 100)
                            )}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-14 text-center">
                <CreditCard
                  className="size-7 text-[var(--feastora-muted)]/60"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
                  No payment records match
                </p>
                <p className="mt-1 max-w-sm text-xs text-[var(--feastora-muted)]">
                  Completed events and customer payment updates will appear
                  here.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
