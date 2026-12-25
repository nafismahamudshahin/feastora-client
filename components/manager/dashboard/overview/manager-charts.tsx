"use client"

import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { PieChart as PieChartIcon, TrendingUp } from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatCompactBdt,
} from "@/components/admin/overview/format"
import type {
  ManagerOverview,
  ManagerOverviewRange,
} from "@/lib/manager/overview-api"
import { cn } from "@/lib/shared/utils"

type MetricView = "revenue" | "bookings"

const RANGE_OPTIONS: { value: ManagerOverviewRange; label: string }[] = [
  { value: "3m", label: "3M" },
  { value: "6m", label: "6M" },
  { value: "12m", label: "12M" },
]

export function ManagerOverviewCharts({
  data,
  range,
  isRefreshing,
  onRangeChange,
}: {
  data: ManagerOverview
  range: ManagerOverviewRange
  isRefreshing: boolean
  onRangeChange: (nextRange: ManagerOverviewRange) => void
}) {
  const prefersReducedMotion = useReducedMotion()
  const [metric, setMetric] = useState<MetricView>("revenue")

  const periodSummary = useMemo(() => {
    const totalRevenue = data.monthlyTrend.reduce(
      (sum, item) => sum + item.revenue,
      0
    )
    const totalBookings = data.monthlyTrend.reduce(
      (sum, item) => sum + item.bookings,
      0
    )
    const count = Math.max(data.monthlyTrend.length, 1)
    return {
      totalRevenue,
      avgRevenue: Math.round(totalRevenue / count),
      totalBookings,
      avgBookings: Math.round((totalBookings / count) * 10) / 10,
    }
  }, [data.monthlyTrend])

  const statusData = useMemo(() => {
    return data.statusBreakdown
      .filter((item) => item.count > 0)
      .map((item) => ({
        status: item.status,
        label: BOOKING_STATUS_META[item.status]?.label ?? item.status,
        color: BOOKING_STATUS_META[item.status]?.color ?? "#94a3b8",
        count: item.count,
      }))
  }, [data.statusBreakdown])

  const totalStatusCount = useMemo(
    () => statusData.reduce((sum, item) => sum + item.count, 0),
    [statusData]
  )

  const strokeColor = metric === "revenue" ? "#ff6b57" : "#3bcbb5"
  const gradientId =
    metric === "revenue" ? "feastoraMgrRevenueGrad" : "feastoraMgrBookingsGrad"

  return (
    <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.45,
          delay: prefersReducedMotion ? 0 : 0.14,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                <TrendingUp className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                {metric === "revenue" ? "Earnings trend" : "Booking demand"}
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-[var(--feastora-muted)]">
              {metric === "revenue"
                ? `${formatCompactBdt(periodSummary.totalRevenue)} paid in ${range.toUpperCase()} · avg ${formatCompactBdt(periodSummary.avgRevenue)}/mo`
                : `${periodSummary.totalBookings.toLocaleString("en-BD")} requests in ${range.toUpperCase()} · avg ${periodSummary.avgBookings}/mo`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Chart metric"
              className="inline-flex rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-1"
            >
              {(["revenue", "bookings"] as const).map((item) => {
                const active = metric === item
                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMetric(item)}
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition",
                      active
                        ? "bg-[var(--feastora-night)] text-white shadow-sm"
                        : "text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                    )}
                  >
                    {item}
                  </button>
                )
              })}
            </div>

            <div
              role="group"
              aria-label="Time range"
              className="inline-flex rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-1"
            >
              {RANGE_OPTIONS.map((option) => {
                const active = range === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    disabled={isRefreshing}
                    onClick={() => onRangeChange(option.value)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-bold transition disabled:opacity-60",
                      active
                        ? "bg-white text-[var(--feastora-ink)] shadow-[0_2px_8px_rgba(16,24,39,0.08)]"
                        : "text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div
          className={cn(
            "mt-6 h-[270px] w-full transition-opacity duration-200",
            isRefreshing && "opacity-60"
          )}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data.monthlyTrend}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="#e8eef4"
                strokeDasharray="4 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6a7b8c", fontSize: 11, fontWeight: 500 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6a7b8c", fontSize: 11 }}
                allowDecimals={false}
                tickFormatter={(value: number) => {
                  if (metric === "bookings") return String(value)
                  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
                  if (value >= 1_000) return `${Math.round(value / 1_000)}k`
                  return String(value)
                }}
              />
              <Tooltip
                cursor={{
                  stroke: strokeColor,
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const row = payload[0]?.payload as
                    | ManagerOverview["monthlyTrend"][number]
                    | undefined
                  if (!row) return null
                  return (
                    <div className="rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-night)]/95 px-4 py-3 text-white shadow-[0_14px_36px_rgba(16,24,39,0.28)] backdrop-blur-md">
                      <p className="text-[11px] font-semibold text-white/60">
                        {label}
                      </p>
                      <p className="mt-1.5 text-sm font-bold tabular-nums">
                        {metric === "revenue"
                          ? formatBdt(row.revenue)
                          : `${row.bookings.toLocaleString("en-BD")} bookings`}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/65 tabular-nums">
                        {metric === "revenue"
                          ? `${row.bookings.toLocaleString("en-BD")} bookings received`
                          : `${formatBdt(row.revenue)} paid earnings`}
                      </p>
                    </div>
                  )
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={strokeColor}
                strokeWidth={2.75}
                fill={`url(#${gradientId})`}
                dot={{
                  r: 4,
                  fill: strokeColor,
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: strokeColor,
                  stroke: "#ffffff",
                  strokeWidth: 2.5,
                }}
                isAnimationActive={!prefersReducedMotion}
                animationDuration={850}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.45,
          delay: prefersReducedMotion ? 0 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex flex-col rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-mint-tint)] text-[#116b5e]">
                <PieChartIcon className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
                Event pipeline
              </h2>
            </div>
            <p className="mt-1.5 text-xs text-[var(--feastora-muted)]">
              Status breakdown across your bookings.
            </p>
          </div>
          <span className="rounded-full bg-[var(--feastora-paper)] px-2.5 py-1 text-[11px] font-semibold text-[var(--feastora-ink-soft)] tabular-nums">
            {data.stats.completionRate}% done
          </span>
        </div>

        {statusData.length ? (
          <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
            <div className="relative mx-auto h-[185px] w-full max-w-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={60}
                    outerRadius={84}
                    paddingAngle={3}
                    cornerRadius={6}
                    strokeWidth={0}
                    isAnimationActive={!prefersReducedMotion}
                    animationDuration={800}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const item = payload[0]?.payload as
                        | (typeof statusData)[number]
                        | undefined
                      if (!item) return null
                      const pct = totalStatusCount
                        ? Math.round((item.count / totalStatusCount) * 100)
                        : 0
                      return (
                        <div className="rounded-xl bg-[var(--feastora-night)] px-3 py-2 text-xs text-white shadow-lg">
                          <span className="font-semibold">{item.label}:</span>{" "}
                          <span className="tabular-nums">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                      )
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-3xl leading-none font-semibold text-[var(--feastora-ink)] tabular-nums">
                  {totalStatusCount.toLocaleString("en-BD")}
                </span>
                <span className="mt-1 text-[10px] font-semibold tracking-wider text-[var(--feastora-muted)] uppercase">
                  Events
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {statusData.map((item) => {
                const share = totalStatusCount
                  ? Math.round((item.count / totalStatusCount) * 100)
                  : 0
                return (
                  <div
                    key={item.status}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/70 px-3 py-2"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--feastora-ink-soft)]">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 text-xs font-bold text-[var(--feastora-ink)] tabular-nums">
                      {item.count}
                      <span className="ml-1 text-[10px] font-medium text-[var(--feastora-muted)]">
                        {share}%
                      </span>
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-10 text-center">
            <PieChartIcon
              className="size-6 text-[var(--feastora-muted)]/60"
              aria-hidden="true"
            />
            <p className="mt-2.5 text-sm font-semibold text-[var(--feastora-ink)]">
              No bookings yet
            </p>
            <p className="mt-1 max-w-[200px] text-xs text-[var(--feastora-muted)]">
              Your event pipeline will light up once customers send requests.
            </p>
          </div>
        )}
      </motion.section>
    </div>
  )
}
