"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import type { Pagination } from "@/lib/admin/console-api"
import { cn } from "@/lib/shared/utils"

export function AdminHeroBanner({
  eyebrow,
  title,
  accent,
  description,
  icon: Icon,
  isBusy,
  onRefresh,
  extraAction,
}: {
  eyebrow: string
  title: string
  accent: string
  description: string
  icon: LucideIcon
  isBusy: boolean
  onRefresh: () => void
  extraAction?: ReactNode
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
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
            <Icon
              className="size-3.5 text-[var(--feastora-accent-bright)]"
              aria-hidden="true"
            />
            {eyebrow}
          </div>

          <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
            {title}{" "}
            <span className="text-[var(--feastora-accent-bright)] italic">
              {accent}
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {extraAction}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isBusy}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={cn("size-3.5", isBusy && "animate-spin")}
              aria-hidden="true"
            />
            {isBusy ? "Updating..." : "Refresh"}
          </button>
          <Link
            href="/dashboard/admin"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Overview
          </Link>
        </div>
      </div>
    </motion.section>
  )
}

export function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  iconClass,
  featured = false,
  index = 0,
}: {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  iconClass: string
  featured?: boolean
  index?: number
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.38,
        delay: prefersReducedMotion ? 0 : index * 0.05,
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
          className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.26),transparent_68%)]"
        />
      )}
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              "text-xs font-semibold",
              featured ? "text-white/70" : "text-[var(--feastora-muted)]"
            )}
          >
            {label}
          </p>
          <p className="mt-3 truncate font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums">
            {value}
          </p>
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
          "relative mt-4 truncate text-[11px] font-medium tabular-nums",
          featured ? "text-white/60" : "text-[var(--feastora-muted)]"
        )}
      >
        {hint}
      </p>
    </motion.div>
  )
}

export function AdminSearchInput({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder,
  ariaLabel,
  isFetching,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: (event: React.FormEvent) => void
  onClear: () => void
  placeholder: string
  ariaLabel: string
  isFetching: boolean
}) {
  return (
    <form onSubmit={onSubmit} className="relative w-full lg:max-w-md">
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
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-11 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-10 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[var(--feastora-muted)] hover:bg-[var(--feastora-paper-soft)] hover:text-[var(--feastora-ink)]"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}

export function AdminPaginationBar({
  pagination,
  noun,
  activeSearch,
  isFetching,
  onPageChange,
}: {
  pagination: Pagination
  noun: [string, string]
  activeSearch: string
  isFetching: boolean
  onPageChange: (nextPage: number) => void
}) {
  const start =
    pagination.total > 0 ? (pagination.page - 1) * pagination.limit + 1 : 0
  const end = Math.min(pagination.page * pagination.limit, pagination.total)

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[var(--feastora-border)] pt-5 text-xs text-[var(--feastora-muted)] sm:flex-row">
      <p className="tabular-nums">
        Showing{" "}
        <strong className="text-[var(--feastora-ink)]">
          {start}–{end}
        </strong>{" "}
        of{" "}
        <strong className="text-[var(--feastora-ink)]">
          {pagination.total}
        </strong>{" "}
        {pagination.total === 1 ? noun[0] : noun[1]}
        {activeSearch ? ` for "${activeSearch}"` : ""}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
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
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={pagination.page >= pagination.totalPages || isFetching}
          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-3 font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export function AdminConsoleSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Loading data" className="space-y-6">
      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          cards === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"
        )}
      >
        <div className="h-[132px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {Array.from({ length: cards - 1 }).map((_, index) => (
          <div
            key={index}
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
      <div className="h-[420px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
    </div>
  )
}

export function AdminErrorState({
  title,
  message,
  onRetry,
}: {
  title: string
  message: string
  onRetry: () => void
}) {
  return (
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
            {title}
          </p>
          <p className="mt-1 text-xs text-[var(--feastora-muted)]">{message}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Try again
      </button>
    </div>
  )
}

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  onReset,
}: {
  icon: LucideIcon
  title: string
  description: string
  onReset?: () => void
}) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-14 text-center">
      <Icon
        className="size-7 text-[var(--feastora-muted)]/60"
        aria-hidden="true"
      />
      <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs text-[var(--feastora-muted)]">
        {description}
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 rounded-full bg-[var(--feastora-night)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
        >
          Reset filters
        </button>
      )}
    </div>
  )
}
