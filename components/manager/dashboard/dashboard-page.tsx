"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  CircleDollarSign,
  ClipboardList,
  EyeOff,
  Package,
  Plus,
  RefreshCw,
  UsersRound,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import {
  formatCompactBdt,
  formatRelativeTime,
} from "@/components/admin/overview/format"
import {
  fetchManagerOverview,
  type ManagerOverview,
  type ManagerOverviewRange,
} from "@/lib/manager/overview-api"
import { cn } from "@/lib/shared/utils"

import { ManagerActionAndSchedule } from "./overview/manager-action-inbox"
import { ManagerOverviewCharts } from "./overview/manager-charts"
import { ManagerSuspensionBanner } from "./overview/manager-suspension-banner"
import { ManagerTopPackages } from "./overview/manager-top-packages"

type KpiCard = {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  iconClass: string
  trend?: number
  featured?: boolean
}

function TrendBadge({ value, dark = false }: { value: number; dark?: boolean }) {
  const isPositive = value > 0
  const isNegative = value < 0
  const Icon = isNegative ? ArrowDownRight : ArrowUpRight

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
        dark
          ? isPositive
            ? "bg-[#3bcbb5]/20 text-[#7ef0dd]"
            : isNegative
              ? "bg-[#ff6b57]/20 text-[#ffb0a2]"
              : "bg-white/10 text-white/70"
          : isPositive
            ? "bg-[#e4f7f3] text-[#0f6457]"
            : isNegative
              ? "bg-[#fff0ed] text-[#b43e2d]"
              : "bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]"
      )}
    >
      {value !== 0 && <Icon className="size-3" aria-hidden="true" />}
      {isPositive ? `+${value}%` : `${value}%`}
    </span>
  )
}

function ManagerOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading manager dashboard"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="h-[144px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-[144px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded-full bg-[var(--feastora-paper-soft)]" />
              <div className="size-9 rounded-xl bg-[var(--feastora-paper-soft)]" />
            </div>
            <div className="mt-7 h-8 w-20 rounded-lg bg-[var(--feastora-paper-soft)]" />
            <div className="mt-3 h-2.5 w-32 rounded-full bg-[var(--feastora-paper-soft)]" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
        <div className="h-[360px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[360px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="h-[300px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[300px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
      </div>
    </div>
  )
}

export function ManagerDashboardPage() {
  const prefersReducedMotion = useReducedMotion()
  const [range, setRange] = useState<ManagerOverviewRange>("6m")
  const [data, setData] = useState<ManagerOverview | null>(null)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const runFetch = useCallback((targetRange: ManagerOverviewRange) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    return fetchManagerOverview(targetRange, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setData(result)
        setError(null)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load your manager overview"
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false)
          setIsRefreshing(false)
        }
      })
  }, [])

  useEffect(() => {
    void runFetch("6m")
    return () => {
      abortRef.current?.abort()
    }
  }, [runFetch])

  const handleRangeChange = useCallback(
    (nextRange: ManagerOverviewRange) => {
      if (nextRange === range) return
      setRange(nextRange)
      setIsRefreshing(true)
      void runFetch(nextRange)
    },
    [range, runFetch]
  )

  const handleRefresh = useCallback(() => {
    if (data) setIsRefreshing(true)
    else setIsInitialLoading(true)
    void runFetch(range)
  }, [data, range, runFetch])

  const kpis: KpiCard[] = data
    ? [
        {
          label: "Total earnings",
          value: formatCompactBdt(data.stats.revenueReceivedBdt),
          hint: `${data.stats.paidBookings.toLocaleString("en-BD")} paid · ${formatCompactBdt(data.stats.pendingCollectionBdt)} awaiting`,
          icon: CircleDollarSign,
          iconClass: "bg-white/10 text-[#7ef0dd]",
          trend: data.stats.revenueChangePercent,
          featured: true,
        },
        {
          label: "New requests",
          value: data.stats.pendingRequests.toLocaleString("en-BD"),
          hint:
            data.stats.manualPendingCount > 0
              ? `${data.stats.manualPendingCount} manual payment${data.stats.manualPendingCount === 1 ? "" : "s"} to verify`
              : "Awaiting your confirmation",
          icon: ClipboardList,
          iconClass: "bg-[#edf2fd] text-[#2f52a3]",
          trend: data.stats.bookingsChangePercent,
        },
        {
          label: "Upcoming events",
          value: data.stats.upcomingEvents.toLocaleString("en-BD"),
          hint: "Confirmed, preparing, or in progress",
          icon: CalendarClock,
          iconClass: "bg-[#fdf3e3] text-[#8a5912]",
        },
        {
          label: "Completed events",
          value: data.stats.completedEvents.toLocaleString("en-BD"),
          hint: `${data.stats.completionRate}% overall completion rate`,
          icon: BadgeCheck,
          iconClass: "bg-[var(--feastora-mint-tint)] text-[#0f6457]",
        },
        {
          label: "Guests served",
          value: data.stats.totalGuestsServed.toLocaleString("en-BD"),
          hint: `Across ${data.stats.totalBookings.toLocaleString("en-BD")} total bookings`,
          icon: UsersRound,
          iconClass:
            "bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]",
        },
        {
          label: "Your packages",
          value: data.stats.totalPackages.toLocaleString("en-BD"),
          hint:
            data.stats.hiddenPackages > 0
              ? `${data.stats.hiddenPackages} hidden · ${data.stats.visiblePackages} live`
              : `${data.stats.visiblePackages} live on marketplace`,
          icon: data.stats.hiddenPackages > 0 ? EyeOff : Package,
          iconClass:
            data.stats.hiddenPackages > 0
              ? "bg-[#fff0ed] text-[#b43e2d]"
              : "bg-[#f3edfc] text-[#5e3a8c]",
        },
      ]
    : []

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
              : { x: [0, 12, 0], y: [0, -8, 0], scale: [1, 1.05, 1] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.18),transparent_68%)]"
          animate={
            prefersReducedMotion
              ? undefined
              : { x: [0, -10, 0], y: [0, 8, 0], scale: [1, 1.06, 1] }
          }
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
              <span className="relative flex size-2">
                {!data?.suspension.active && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--feastora-mint)] opacity-60 motion-reduce:hidden" />
                )}
                <span
                  className={cn(
                    "relative inline-flex size-2 rounded-full",
                    data?.suspension.active
                      ? "bg-[#ff6b57]"
                      : "bg-[var(--feastora-mint)]"
                  )}
                />
              </span>
              {data?.suspension.active
                ? "Account suspended · Packages hidden"
                : data
                  ? `Manager workspace · Updated ${formatRelativeTime(data.generatedAt)}`
                  : "Manager workspace"}
            </div>

            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              Service{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                command center
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Track earnings, respond to booking requests, monitor upcoming
              events, and see how your catering packages perform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isInitialLoading || isRefreshing}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  (isInitialLoading || isRefreshing) && "animate-spin"
                )}
                aria-hidden="true"
              />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              href="/dashboard/manager/booking-requests"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12]"
            >
              <ClipboardList className="size-3.5" aria-hidden="true" />
              Requests
            </Link>
            <Link
              href="/dashboard/manager/packages/new"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              New package
            </Link>
          </div>
        </div>
      </motion.section>

      {data?.suspension.active && (
        <ManagerSuspensionBanner suspension={data.suspension} />
      )}

      {isInitialLoading ? (
        <ManagerOverviewSkeleton />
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
                Could not load your manager overview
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
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {kpis.map(
              (
                { label, value, hint, icon: Icon, iconClass, trend, featured },
                index
              ) => (
                <motion.div
                  key={label}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.4,
                    delay: prefersReducedMotion ? 0 : index * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                  className={cn(
                    "relative overflow-hidden rounded-[20px] p-5 transition-shadow duration-300",
                    featured
                      ? "bg-[linear-gradient(135deg,#17263a_0%,#101827_100%)] text-white shadow-[0_14px_34px_rgba(16,24,39,0.2)] hover:shadow-[0_20px_42px_rgba(16,24,39,0.26)]"
                      : "border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink)] shadow-[0_8px_24px_rgba(16,24,39,0.035)] hover:shadow-[0_14px_32px_rgba(16,24,39,0.08)]"
                  )}
                >
                  {featured && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.28),transparent_68%)]"
                    />
                  )}
                  <div className="relative flex items-start justify-between gap-3">
                    <div>
                      <p
                        className={cn(
                          "text-xs font-semibold",
                          featured
                            ? "text-white/70"
                            : "text-[var(--feastora-muted)]"
                        )}
                      >
                        {label}
                      </p>
                      <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                        <p className="font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums">
                          {value}
                        </p>
                        {trend !== undefined && (
                          <TrendBadge value={trend} dark={featured} />
                        )}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-xl",
                        iconClass
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p
                    className={cn(
                      "relative mt-4 text-[11px] font-medium tabular-nums",
                      featured ? "text-white/60" : "text-[var(--feastora-muted)]"
                    )}
                  >
                    {hint}
                  </p>
                </motion.div>
              )
            )}
          </div>

          <ManagerOverviewCharts
            data={data}
            range={range}
            isRefreshing={isRefreshing}
            onRangeChange={handleRangeChange}
          />

          <ManagerActionAndSchedule
            pendingActions={data.pendingActions}
            upcomingSchedule={data.upcomingSchedule}
            onActionCompleted={handleRefresh}
          />

          <ManagerTopPackages packages={data.topPackages} />
        </>
      ) : null}
    </div>
  )
}
