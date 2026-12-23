"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpRight,
  CalendarCheck2,
  CircleDollarSign,
  Package,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  fetchCompanyReviews,
} from "@/lib/reviews/reviews-api"
import { fetchPublicPackages } from "@/lib/public/packages-api"
import { cn } from "@/lib/shared/utils"

const monthlyReviews = [
  { month: "Jul", reviews: 14 },
  { month: "Aug", reviews: 19 },
  { month: "Sep", reviews: 17 },
  { month: "Oct", reviews: 28 },
  { month: "Nov", reviews: 34 },
  { month: "Dec", reviews: 48 },
]

const fallbackCategories = [
  { name: "Wedding Catering", count: 142 },
  { name: "Birthday Catering", count: 118 },
  { name: "Corporate Catering", count: 96 },
  { name: "Family Gathering", count: 84 },
  { name: "Other", count: 52 },
]

const barColors = ["#154c3b", "#1f6b4f", "#57a66e", "#8cc48d", "#f2b45c"]

const transactions = [
  {
    id: "TXN-4821",
    customer: "Nafis Mahamud",
    caterer: "Family Dawat",
    method: "bKash",
    amount: "BDT 12,400",
    status: "Paid" as const,
  },
  {
    id: "TXN-4819",
    customer: "Sadia Rahman",
    caterer: "Garden BBQ",
    method: "SSLCommerz",
    amount: "BDT 8,900",
    status: "Pending" as const,
  },
  {
    id: "TXN-4817",
    customer: "Tanvir Ahmed",
    caterer: "Premium Seafood",
    method: "Card",
    amount: "BDT 15,600",
    status: "Failed" as const,
  },
  {
    id: "TXN-4814",
    customer: "Nusrat Jahan",
    caterer: "Tea Reception",
    method: "Stripe",
    amount: "BDT 6,200",
    status: "Refunded" as const,
  },
]

const statusStyles = {
  Paid: "bg-[#143f32] text-white",
  Pending: "bg-[#f8dfad] text-[#8a5a12]",
  Failed: "bg-[#f8d5cd] text-[#b64534]",
  Refunded: "bg-[#e5defb] text-[#5b4ca6]",
}

export function AdminDashboardPage() {
  const prefersReducedMotion = useReducedMotion()
  const [packageCount, setPackageCount] = useState<number | null>(null)
  const [categories, setCategories] = useState(fallbackCategories)
  const [reviewCount, setReviewCount] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicPackages({ limit: 100 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setPackageCount(result.pagination.total)
        if (result.facets.categories.length) {
          setCategories(result.facets.categories.slice(0, 5))
        }
      })
      .catch(() => {})

    fetchCompanyReviews(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setReviewCount(result.reviewCount)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  const stats = [
    { label: "Customers", value: "1,240", icon: UsersRound, dark: false },
    { label: "Catering managers", value: "58", icon: Sparkles, dark: false },
    {
      label: "Packages",
      value: packageCount !== null ? packageCount.toLocaleString("en-BD") : "—",
      icon: Package,
      dark: false,
    },
    { label: "Bookings", value: "1,905", icon: CalendarCheck2, dark: false },
    { label: "Completed events", value: "1,410", icon: UtensilsCrossed, dark: false },
    {
      label: "Revenue received",
      value: "BDT 18.6M",
      icon: CircleDollarSign,
      dark: true,
    },
  ]

  const maxCategory = Math.max(...categories.map((item) => item.count), 1)

  return (
    <div className="space-y-6 sm:space-y-7">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.55,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative isolate overflow-hidden rounded-[26px] bg-[linear-gradient(115deg,#0c1c16_0%,#123128_58%,#163d30_100%)] px-6 py-7 text-white shadow-[0_20px_50px_rgba(12,28,22,0.16)] sm:px-9 sm:py-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[6%] -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.2),transparent_68%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-[2%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.16),transparent_68%)] blur-3xl"
        />

        <div className="flex items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
              Admin console
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
              Platform{" "}
              <span className="italic text-[var(--feastora-accent)]">
                overview
              </span>
            </h1>
            <p className="mt-2 text-xs leading-5 text-white/60 sm:text-sm">
              A live look at Feastora&apos;s growth. Some figures are a design
              preview until admin reporting is connected.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 sm:flex" aria-hidden="true">
            <div className="relative flex size-16 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md">
              <span className="size-7 rounded-full bg-[#f2b45c]" />
              <span className="absolute -right-1 bottom-1 size-4 rounded-full bg-[#3bcbb5] ring-2 ring-[#123128]" />
              <span className="absolute -bottom-5 -left-2 size-4 rounded-full bg-[var(--feastora-accent)] ring-2 ring-[#123128]" />
            </div>
            <div className="relative flex size-24 items-center justify-center rounded-full border-4 border-white/85 bg-[#fbf6ec] shadow-[0_12px_30px_rgba(0,0,0,0.25)]">
              <span className="absolute top-2 right-2 size-6 rounded-full bg-[var(--feastora-accent)]" />
              <span className="absolute right-4 bottom-3 size-7 rounded-full bg-[#f2b45c]" />
              <span className="absolute bottom-3 left-3 size-6 rounded-full bg-[#3bcbb5]" />
              <span className="absolute top-4 left-4 size-5 rounded-full bg-[#2c7a5b]" />
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {stats.map(({ label, value, icon: Icon, dark }, index) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: prefersReducedMotion ? 0 : index * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            className={cn(
              "rounded-[20px] border p-4 shadow-[0_8px_24px_rgba(27,39,30,0.04)] transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(27,39,30,0.1)] sm:p-5",
              dark
                ? "border-[#163d30] bg-[linear-gradient(145deg,#144234,#0d2a21)] text-white"
                : "border-[#eee5d7] bg-white text-[var(--feastora-ink)]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <p
                className={cn(
                  "text-[10px] font-semibold tracking-wide sm:text-[11px]",
                  dark ? "text-white/75" : "text-[var(--feastora-muted)]"
                )}
              >
                {label}
              </p>
              <Icon
                className={cn(
                  "size-3.5 shrink-0",
                  dark ? "text-[#7fd9bd]" : "text-[#8ab09b]"
                )}
                aria-hidden="true"
              />
            </div>
            <p className="mt-5 font-serif text-2xl leading-none font-semibold tracking-tight sm:text-[28px]">
              {value}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-[22px] border border-[#eee5d7] bg-white p-5 shadow-[0_10px_30px_rgba(27,39,30,0.04)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)]">
              Customer reviews by month
            </h2>
            <span className="rounded-full bg-[#eef6f1] px-3 py-1 text-[10px] font-semibold text-[#1f6b4f]">
              {reviewCount !== null ? `${reviewCount} reviews total` : "Preview"}
            </span>
          </div>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyReviews}
                margin={{ top: 10, right: 12, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3bcbb5" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#3bcbb5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#f0e9dd"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9a948b", fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9a948b", fontSize: 11 }}
                  domain={[0, 60]}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid #eee5d7",
                    boxShadow: "0 12px 30px rgba(16,24,39,0.12)",
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value} reviews`, "Reviews"]}
                />
                <Area
                  type="monotone"
                  dataKey="reviews"
                  stroke="#154c3b"
                  strokeWidth={2.5}
                  fill="url(#adminAreaFill)"
                  dot={{
                    r: 4.5,
                    fill: "var(--feastora-accent)",
                    stroke: "#fff",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 6, fill: "var(--feastora-accent)" }}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={1200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-[22px] border border-[#eee5d7] bg-white p-5 shadow-[0_10px_30px_rgba(27,39,30,0.04)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)]">
              Most popular categories
            </h2>
            <Link
              href="/dashboard/admin/categories"
              className="text-[11px] font-semibold text-[#1f6b4f] hover:underline"
            >
              View categories
            </Link>
          </div>
          <div className="mt-6 space-y-5">
            {categories.map((category, index) => {
              const width = Math.round((category.count / maxCategory) * 100)
              return (
                <div key={category.name}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-[var(--feastora-ink-soft)]">
                      {category.name}
                    </span>
                    <span className="font-semibold text-[var(--feastora-muted)] tabular-nums">
                      {category.count}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#f5f0e6]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${width}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.85,
                        delay: prefersReducedMotion ? 0 : 0.1 + index * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: barColors[index % barColors.length],
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.section>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.5,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="rounded-[22px] border border-[#eee5d7] bg-white p-5 shadow-[0_10px_30px_rgba(27,39,30,0.04)] sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)]">
              Recent transactions
            </h2>
            <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
              Sample rows — live transaction reporting coming soon
            </p>
          </div>
          <Link
            href="/dashboard/admin/transactions"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1f6b4f] hover:underline"
          >
            View all transactions
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#f0e9dd] text-[10px] font-bold tracking-[0.12em] text-[#a49d92] uppercase">
                <th className="pb-3 font-bold">Transaction</th>
                <th className="pb-3 font-bold">Customer</th>
                <th className="pb-3 font-bold">Caterer</th>
                <th className="pb-3 font-bold">Method</th>
                <th className="pb-3 font-bold">Amount</th>
                <th className="pb-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#f5f0e6] transition-colors last:border-0 hover:bg-[#fbf8f2]"
                >
                  <td className="py-3.5 font-semibold text-[var(--feastora-ink)]">
                    {item.id}
                  </td>
                  <td className="py-3.5 text-[var(--feastora-muted)]">
                    {item.customer}
                  </td>
                  <td className="py-3.5 text-[var(--feastora-muted)]">
                    {item.caterer}
                  </td>
                  <td className="py-3.5 text-[var(--feastora-muted)]">
                    {item.method}
                  </td>
                  <td className="py-3.5 font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {item.amount}
                  </td>
                  <td className="py-3.5">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-3 py-1 text-[10px] font-bold",
                        statusStyles[item.status]
                      )}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>
    </div>
  )
}
