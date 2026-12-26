"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  LoaderCircle,
  RefreshCw,
  Search,
  Store,
  UsersRound,
  UtensilsCrossed,
  X,
} from "lucide-react"

import { usePackageSave } from "@/components/shared/use-package-save"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import {
  fetchPublicPackages,
  type PublicPackagesResponse,
  type PublicPackagesSort,
} from "@/lib/public/packages-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

const SORT_OPTIONS: { value: PublicPackagesSort; label: string }[] = [
  { value: "recent", label: "Recently updated" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
]

const PAGE_LIMIT = 9

function CustomerPackageCard({
  pkg,
  index,
}: {
  pkg: PublicCateringPackage
  index: number
}) {
  const prefersReducedMotion = useReducedMotion()
  const { isSaved, toggleSave } = usePackageSave(pkg.id, pkg.name)
  const imageUrl = getSafeProfileImageUrl(pkg.imageUrl)

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.34,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.28),
      }}
      className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[var(--feastora-border)] bg-white shadow-[0_10px_30px_rgba(16,24,39,0.04)] transition-shadow hover:shadow-[0_16px_40px_rgba(16,24,39,0.09)]"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[var(--feastora-paper-soft)]">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={pkg.name}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#17263a_0%,#243c57_100%)] text-white/40">
            <UtensilsCrossed className="size-10" aria-hidden="true" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-[var(--feastora-night)]/85 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
          {pkg.category}
        </span>
        <button
          type="button"
          onClick={toggleSave}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${pkg.name} from saved` : `Save ${pkg.name}`}
          className={cn(
            "absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border backdrop-blur-sm transition",
            isSaved
              ? "border-[var(--feastora-accent)] bg-[var(--feastora-accent)] text-[var(--feastora-night)]"
              : "border-white/30 bg-black/25 text-white hover:bg-white hover:text-[var(--feastora-accent-deep)]"
          )}
        >
          <Heart className={cn("size-4", isSaved && "fill-current")} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
          {pkg.name}
        </h2>
        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--feastora-muted)]">
          {pkg.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--feastora-border)] pt-3.5 text-xs">
          <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
            ৳{pkg.pricePerPerson.toLocaleString("en-BD")}
            <span className="font-normal text-[var(--feastora-muted)]">
              {" "}
              / person
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--feastora-muted)]">
            <UsersRound className="size-3.5" aria-hidden="true" />
            Min. {pkg.minimumGuests}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2 pt-1">
          <Link
            href={`/packages/${encodeURIComponent(pkg.id)}`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-accent-deep)]"
          >
            View details
          </Link>
          <Link
            href={`/packages/${encodeURIComponent(pkg.id)}/book`}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--feastora-night)] px-3.5 text-xs font-bold text-white transition hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-night)]"
          >
            Book now
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

export function CustomerPackagesPage() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<PublicPackagesResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [category, setCategory] = useState("")
  const [sort, setSort] = useState<PublicPackagesSort>("recent")
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      category: string
      sort: PublicPackagesSort
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchPublicPackages(
        {
          ...(params.search ? { search: params.search } : {}),
          ...(params.category ? { category: params.category } : {}),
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
              : "Could not load catering packages"
          )
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsLoading(false)
            setIsFetching(false)
          }
        })
    },
    []
  )

  useEffect(() => {
    void runFetch({ search: "", category: "", sort: "recent", page: 1 })
    return () => {
      abortRef.current?.abort()
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    }
  }, [runFetch])

  const triggerQuery = useCallback(
    (next: {
      search: string
      category: string
      sort: PublicPackagesSort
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
      triggerQuery({ search: trimmed, category, sort, page: 1 })
    }, 300)
  }

  function handleClearFilters() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setCategory("")
    setSort("recent")
    setPage(1)
    triggerQuery({ search: "", category: "", sort: "recent", page: 1 })
  }

  const packages = data?.packages ?? []
  const pagination = data?.pagination
  const categories = data?.facets.categories ?? []
  const hasFilters = Boolean(activeSearch || category || sort !== "recent")

  return (
    <div className="space-y-6">
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
        className="relative isolate overflow-hidden rounded-[26px] bg-[linear-gradient(120deg,#101827_0%,#17263a_60%,#1e334a_100%)] px-6 py-7 text-white shadow-[0_20px_50px_rgba(16,24,39,0.14)] sm:px-8 sm:py-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.22),transparent_68%)]"
        />
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-accent-bright)] uppercase">
              <Store className="size-3.5" aria-hidden="true" />
              Customer space · Catering catalog
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Explore catering packages
            </h1>
            <p className="mt-2 text-sm text-white/65">
              Compare menus, save favorites, and submit your event booking
              request right from your dashboard.
            </p>
          </div>
          <Link
            href="/dashboard/customer/saved-packages"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white transition hover:bg-white/18"
          >
            <Heart className="size-3.5 text-[var(--feastora-accent-bright)]" aria-hidden="true" />
            Saved packages
          </Link>
        </div>
      </motion.section>

      <section className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_30px_rgba(16,24,39,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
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
              placeholder="Search packages or dishes..."
              aria-label="Search catering packages"
              className="h-10 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-9 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-[var(--feastora-muted)]"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={category}
              onChange={(event) => {
                const nextCategory = event.target.value
                setCategory(nextCategory)
                setPage(1)
                triggerQuery({
                  search: activeSearch,
                  category: nextCategory,
                  sort,
                  page: 1,
                })
              }}
              aria-label="Filter by category"
              className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} ({item.count})
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) => {
                const nextSort = event.target.value as PublicPackagesSort
                setSort(nextSort)
                setPage(1)
                triggerQuery({
                  search: activeSearch,
                  category,
                  sort: nextSort,
                  page: 1,
                })
              }}
              aria-label="Sort packages"
              className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div
            role="status"
            aria-label="Loading packages"
            className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-[340px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-[var(--feastora-paper)]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#fecaca] bg-[#fef2f2] p-10 text-center">
            <AlertCircle className="size-6 text-[#b91c1c]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#991b1b]">{error}</p>
            <button
              type="button"
              onClick={() => {
                setIsLoading(true)
                void runFetch({ search: activeSearch, category, sort, page })
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--feastora-night)] px-4 py-2 text-xs font-bold text-white"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : packages.length > 0 ? (
          <>
            <div
              className={cn(
                "mt-6 grid gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3",
                isFetching && "opacity-60"
              )}
            >
              {packages.map((pkg, idx) => (
                <CustomerPackageCard key={pkg.id} pkg={pkg} index={idx} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-[var(--feastora-border)] pt-5 text-xs text-[var(--feastora-muted)]">
                <span className="tabular-nums">
                  {pagination.total}{" "}
                  {pagination.total === 1 ? "package" : "packages"} available
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1 || isFetching}
                    onClick={() =>
                      triggerQuery({
                        search: activeSearch,
                        category,
                        sort,
                        page: page - 1,
                      })
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] px-3 font-semibold text-[var(--feastora-ink-soft)] disabled:opacity-45"
                  >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    Prev
                  </button>
                  <span className="font-semibold text-[var(--feastora-ink)] tabular-nums">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages || isFetching}
                    onClick={() =>
                      triggerQuery({
                        search: activeSearch,
                        category,
                        sort,
                        page: page + 1,
                      })
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] px-3 font-semibold text-[var(--feastora-ink-soft)] disabled:opacity-45"
                  >
                    Next
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-6 py-14 text-center">
            <Store className="mx-auto size-8 text-[var(--feastora-muted)]/60" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
              No packages match your filters
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 rounded-full bg-[var(--feastora-night)] px-4 py-2 text-xs font-semibold text-white"
              >
                Show all packages
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
