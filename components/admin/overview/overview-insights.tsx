"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowUpRight,
  CreditCard,
  Flame,
  Wallet,
} from "lucide-react"

import type { AdminOverview } from "@/lib/admin/overview-api"
import { cn } from "@/lib/shared/utils"

import {
  PAYMENT_METHOD_COLORS,
  formatCompactBdt,
  formatMethodLabel,
} from "./format"

const RANK_BADGE_STYLES = [
  "bg-[var(--feastora-night)] text-white",
  "bg-[var(--feastora-accent)] text-[var(--feastora-night)]",
  "bg-[var(--feastora-mint-tint)] text-[#0f6457]",
  "bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink-soft)]",
  "bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink-soft)]",
]

const BAR_GRADIENTS = [
  "from-[#17263a] to-[#304c6d]",
  "from-[#ff6b57] to-[#ff9885]",
  "from-[#22a691] to-[#3bcbb5]",
  "from-[#5b83d7] to-[#84a4e6]",
  "from-[#e0a14a] to-[#edc07c]",
]

export function OverviewInsights({ data }: { data: AdminOverview }) {
  const prefersReducedMotion = useReducedMotion()
  const maxBookings = Math.max(
    ...data.popularPackages.map((item) => item.bookings),
    1
  )
  const totalMethodAmount = data.paymentMethods.reduce(
    (sum, item) => sum + item.amountBdt,
    0
  )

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
              <Flame className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                Top performing packages
              </h2>
              <p className="text-xs text-[var(--feastora-muted)]">
                Ranked by non-cancelled booking volume.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/admin/packages"
            className="inline-flex items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-ink)]"
          >
            All packages
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {data.popularPackages.length ? (
          <div className="mt-6 space-y-4">
            {data.popularPackages.map((item, index) => {
              const width = Math.max(
                6,
                Math.round((item.bookings / maxBookings) * 100)
              )
              return (
                <div
                  key={item.id || `${item.name}-${index}`}
                  className="group rounded-2xl border border-transparent bg-[var(--feastora-paper)]/65 p-3.5 transition hover:border-[var(--feastora-border)] hover:bg-white hover:shadow-[0_6px_18px_rgba(16,24,39,0.04)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold tabular-nums",
                          RANK_BADGE_STYLES[index] ??
                            RANK_BADGE_STYLES[RANK_BADGE_STYLES.length - 1]
                        )}
                      >
                        #{index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--feastora-muted)]">
                          {item.category}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold text-[var(--feastora-ink)] tabular-nums">
                        {item.bookings.toLocaleString("en-BD")}{" "}
                        <span className="text-xs font-medium text-[var(--feastora-muted)]">
                          {item.bookings === 1 ? "booking" : "bookings"}
                        </span>
                      </p>
                      <p className="text-[11px] font-medium text-[var(--feastora-muted)] tabular-nums">
                        {formatCompactBdt(item.revenueBdt)} value
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--feastora-paper-soft)]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${width}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.75,
                        delay: prefersReducedMotion ? 0 : index * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        BAR_GRADIENTS[index % BAR_GRADIENTS.length]
                      )}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
            <Flame
              className="size-6 text-[var(--feastora-muted)]/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
              No package rankings yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--feastora-muted)]">
              Popular packages will automatically rank as bookings arrive.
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
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#edf2fd] text-[#2f52a3]">
            <Wallet className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
              Payment health
            </h2>
            <p className="text-xs text-[var(--feastora-muted)]">
              Paid revenue split by gateway &amp; pending collections.
            </p>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 rounded-2xl border p-4",
            data.stats.pendingCollectionCount > 0
              ? "border-[#f3c9c2] bg-[#fff5f2]"
              : "border-[#bcebe2] bg-[#eefbf8]"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {data.stats.pendingCollectionCount > 0 ? (
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0 text-[var(--feastora-accent-deep)]"
                  aria-hidden="true"
                />
              ) : (
                <CreditCard
                  className="mt-0.5 size-4 shrink-0 text-[#0f6457]"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="text-xs font-bold text-[var(--feastora-ink)]">
                  {data.stats.pendingCollectionCount > 0
                    ? `${data.stats.pendingCollectionCount} completed ${data.stats.pendingCollectionCount === 1 ? "event awaits" : "events await"} payment`
                    : "All completed events settled"}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                  {data.stats.manualPendingCount > 0
                    ? `${data.stats.manualPendingCount} manual transfer${data.stats.manualPendingCount === 1 ? "" : "s"} pending manager review`
                    : data.stats.pendingCollectionCount > 0
                      ? "Customers have due or in-progress checkouts."
                      : "No overdue balances on completed events."}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-sm font-bold text-[var(--feastora-ink)] tabular-nums">
              {formatCompactBdt(data.stats.pendingCollectionBdt)}
            </span>
          </div>
        </div>

        {data.paymentMethods.length ? (
          <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
            <div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--feastora-paper-soft)]">
                {data.paymentMethods.map((item) => {
                  const pct = totalMethodAmount
                    ? (item.amountBdt / totalMethodAmount) * 100
                    : 0
                  const color =
                    PAYMENT_METHOD_COLORS[item.method.toLowerCase()] ??
                    PAYMENT_METHOD_COLORS.other
                  return (
                    <div
                      key={item.method}
                      title={`${formatMethodLabel(item.method)}: ${Math.round(pct)}%`}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                      style={{
                        width: `${Math.max(pct, 4)}%`,
                        backgroundColor: color,
                      }}
                    />
                  )
                })}
              </div>

              <div className="mt-4 space-y-2.5">
                {data.paymentMethods.map((item) => {
                  const share = totalMethodAmount
                    ? Math.round((item.amountBdt / totalMethodAmount) * 100)
                    : 0
                  const color =
                    PAYMENT_METHOD_COLORS[item.method.toLowerCase()] ??
                    PAYMENT_METHOD_COLORS.other
                  return (
                    <div
                      key={item.method}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/60 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <div>
                          <p className="text-xs font-semibold text-[var(--feastora-ink)]">
                            {formatMethodLabel(item.method)}
                          </p>
                          <p className="text-[11px] text-[var(--feastora-muted)] tabular-nums">
                            {item.count.toLocaleString("en-BD")} paid{" "}
                            {item.count === 1 ? "booking" : "bookings"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-[var(--feastora-ink)] tabular-nums">
                          {formatCompactBdt(item.amountBdt)}
                        </p>
                        <p className="text-[10px] font-semibold text-[var(--feastora-muted)] tabular-nums">
                          {share}% share
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[var(--feastora-paper)] px-4 py-3 text-xs">
              <span className="font-medium text-[var(--feastora-muted)]">
                Average paid booking
              </span>
              <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
                {formatCompactBdt(data.stats.averageBookingValueBdt)}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-10 text-center">
            <Wallet
              className="size-6 text-[var(--feastora-muted)]/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
              No paid transactions yet
            </p>
            <p className="mt-1 max-w-[220px] text-xs text-[var(--feastora-muted)]">
              Gateway splits appear after the first completed booking is paid.
            </p>
          </div>
        )}
      </motion.section>
    </div>
  )
}
