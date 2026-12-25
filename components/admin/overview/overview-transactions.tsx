"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowUpRight, ReceiptText, Search, X } from "lucide-react"

import type {
  AdminOverview,
  TransactionStatus,
} from "@/lib/admin/overview-api"
import { cn } from "@/lib/shared/utils"

import {
  TRANSACTION_STATUS_META,
  formatBdt,
  formatMethodLabel,
  formatShortDate,
  getInitials,
} from "./format"

type FilterOption = "All" | TransactionStatus

export function OverviewTransactions({
  transactions,
}: {
  transactions: AdminOverview["transactions"]
}) {
  const prefersReducedMotion = useReducedMotion()
  const [statusFilter, setStatusFilter] = useState<FilterOption>("All")
  const [query, setQuery] = useState("")

  const availableFilters = useMemo<FilterOption[]>(() => {
    const present = new Set<TransactionStatus>(
      transactions.map((item) => item.status)
    )
    const ordered: TransactionStatus[] = [
      "Paid",
      "Awaiting Review",
      "Due",
      "Checkout",
      "Pending",
      "Failed",
      "Refunded",
      "Cancelled",
    ]
    return ["All", ...ordered.filter((status) => present.has(status))]
  }, [transactions])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return transactions.filter((item) => {
      if (statusFilter !== "All" && item.status !== statusFilter) return false
      if (!normalized) return true
      return (
        item.id.toLowerCase().includes(normalized) ||
        item.customer.toLowerCase().includes(normalized) ||
        item.caterer.toLowerCase().includes(normalized) ||
        item.method.toLowerCase().includes(normalized)
      )
    })
  }, [query, statusFilter, transactions])

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink)]">
            <ReceiptText className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
              Recent transactions
            </h2>
            <p className="text-xs text-[var(--feastora-muted)]">
              Latest booking activity across all customers and packages.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[var(--feastora-muted)]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search customer, package, ID..."
              aria-label="Search recent transactions"
              className="h-9 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-8 pl-8 text-xs text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white sm:w-60"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[var(--feastora-muted)] hover:bg-[var(--feastora-paper-soft)] hover:text-[var(--feastora-ink)]"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <Link
            href="/dashboard/admin/transactions"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
          >
            View all
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {transactions.length > 0 && availableFilters.length > 2 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {availableFilters.map((filter) => {
            const active = statusFilter === filter
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(filter)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                  active
                    ? "bg-[var(--feastora-night)] text-white shadow-sm"
                    : "border border-[var(--feastora-border)] bg-[var(--feastora-paper)] text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                )}
              >
                {filter}
              </button>
            )
          })}
        </div>
      )}

      {filtered.length ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-[var(--feastora-border)] text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                <th className="pr-4 pb-3">Reference</th>
                <th className="px-4 pb-3">Customer</th>
                <th className="px-4 pb-3">Package</th>
                <th className="px-4 pb-3">Method</th>
                <th className="px-4 pb-3">Updated</th>
                <th className="px-4 pb-3 text-right">Amount</th>
                <th className="pl-4 pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--feastora-border)]/60 text-xs">
              {filtered.map((item) => {
                const statusMeta =
                  TRANSACTION_STATUS_META[item.status] ??
                  TRANSACTION_STATUS_META.Pending
                return (
                  <tr
                    key={item.id}
                    className="group transition-colors hover:bg-[var(--feastora-paper)]/80"
                  >
                    <td className="py-3.5 pr-4 font-mono text-[11px] font-semibold text-[var(--feastora-ink)]">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--feastora-paper-soft)] text-[10px] font-bold text-[var(--feastora-ink-soft)]">
                          {getInitials(item.customer)}
                        </span>
                        <span className="font-medium text-[var(--feastora-ink)]">
                          {item.customer}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[220px] truncate font-medium text-[var(--feastora-ink-soft)]">
                        {item.caterer}
                      </p>
                      {(item.category || item.guestCount) && (
                        <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                          {[
                            item.category,
                            item.guestCount ? `${item.guestCount} guests` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-lg border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-2.5 py-1 text-[11px] font-medium text-[var(--feastora-ink-soft)]">
                        {formatMethodLabel(item.method)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--feastora-muted)] tabular-nums">
                      {formatShortDate(item.updatedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[var(--feastora-ink)] tabular-nums">
                      {formatBdt(item.amountBdt)}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold whitespace-nowrap",
                          statusMeta.badge
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", statusMeta.dot)}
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
      ) : (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
          <ReceiptText
            className="size-6 text-[var(--feastora-muted)]/60"
            aria-hidden="true"
          />
          <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
            {transactions.length
              ? "No matching transactions"
              : "No transactions yet"}
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--feastora-muted)]">
            {transactions.length
              ? "Try clearing your search term or selecting a different status filter."
              : "Recent booking payments and requests will appear here."}
          </p>
          {(query || statusFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setStatusFilter("All")
              }}
              className="mt-4 rounded-full border border-[var(--feastora-border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--feastora-ink)] transition hover:border-[var(--feastora-accent)]"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </motion.section>
  )
}
