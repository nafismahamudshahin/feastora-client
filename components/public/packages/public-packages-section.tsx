"use client"

import { startTransition, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Search,
  UtensilsCrossed,
} from "lucide-react"
import { motion, useReducedMotion, type Variants } from "framer-motion"

import { CateringPackageCard } from "@/components/public/packages/catering-package-card"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import {
  buildPublicPackagesUrl,
  fetchPublicPackages,
  isPublicPackagesSort,
  type PublicPackagesRequest,
  type PublicPackagesResponse,
  type PublicPackagesSort,
} from "@/lib/public/packages-api"

const PAGE_SIZE = 8

export function PublicPackagesSection({
  title,
  description,
  limit,
  id,
  catalog = false,
}: {
  title: string
  description: string
  limit?: number
  id?: string
  catalog?: boolean
}) {
  const prefersReducedMotion = useReducedMotion()
  const [packages, setPackages] = useState<PublicCateringPackage[]>([])
  const [loadedRequestKey, setLoadedRequestKey] = useState<string | null>(null)
  const [requestError, setRequestError] = useState<{
    key: string
    message: string
  } | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [search, setSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All packages")
  const [minimumPrice, setMinimumPrice] = useState<number | null>(null)
  const [maximumPrice, setMaximumPrice] = useState<number | null>(null)
  const [sortOrder, setSortOrder] = useState<PublicPackagesSort>("recent")
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: limit ?? PAGE_SIZE,
    total: 0,
    totalPages: 1,
  })
  const [facets, setFacets] = useState<PublicPackagesResponse["facets"]>({
    categories: [],
    minPrice: null,
    maxPrice: null,
  })
  const [catalogReady, setCatalogReady] = useState(!catalog)
  const selectedMinimumPrice = minimumPrice ?? facets?.minPrice ?? 0
  const selectedMaximumPrice = maximumPrice ?? facets?.maxPrice ?? 0
  const categories = facets?.categories ?? []
  const allPackageCount = categories.reduce(
    (total, category) => total + category.count,
    0
  )
  const categoryOptions = [
    { name: "All packages", count: allPackageCount },
    ...categories,
  ]
  const request = useMemo<PublicPackagesRequest>(() => {
    if (!catalog) return limit ? { limit } : {}

    return {
      search: appliedSearch || undefined,
      category:
        selectedCategory === "All packages" ? undefined : selectedCategory,
      minPrice: minimumPrice ?? undefined,
      maxPrice: maximumPrice ?? undefined,
      sort: sortOrder === "recent" ? undefined : sortOrder,
      page,
      limit: PAGE_SIZE,
    }
  }, [
    appliedSearch,
    catalog,
    limit,
    maximumPrice,
    minimumPrice,
    page,
    selectedCategory,
    sortOrder,
  ])
  const endpoint = buildPublicPackagesUrl(request)
  const requestKey = `${endpoint}:${retryCount}`
  const error = requestError?.key === requestKey ? requestError.message : null
  const isLoading = error === null && loadedRequestKey !== requestKey

  const gridVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.08,
      },
    },
  }
  const cardVariants: Variants = {
    hidden: {
      opacity: prefersReducedMotion ? 1 : 0,
      y: prefersReducedMotion ? 0 : 18,
      scale: prefersReducedMotion ? 1 : 0.98,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.38,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  useEffect(() => {
    if (!catalog) return

    const query = new URLSearchParams(window.location.search)
    const searchFromUrl = query.get("search") ?? ""
    const categoryFromUrl = query.get("category") ?? "All packages"
    const minFromUrl = Number(query.get("minPrice"))
    const maxFromUrl = Number(query.get("maxPrice"))
    const sortFromUrl = query.get("sort") ?? "recent"
    const pageFromUrl = Number(query.get("page"))

    startTransition(() => {
      setSearch(searchFromUrl)
      setAppliedSearch(searchFromUrl.trim())
      setSelectedCategory(categoryFromUrl)
      setMinimumPrice(
        query.has("minPrice") && Number.isFinite(minFromUrl) ? minFromUrl : null
      )
      setMaximumPrice(
        query.has("maxPrice") && Number.isFinite(maxFromUrl) ? maxFromUrl : null
      )
      setSortOrder(isPublicPackagesSort(sortFromUrl) ? sortFromUrl : "recent")
      setPage(
        Number.isInteger(pageFromUrl) && pageFromUrl > 0 ? pageFromUrl : 1
      )
      setCatalogReady(true)
    })
  }, [catalog])

  useEffect(() => {
    if (!catalog || !catalogReady) return

    const nextSearch = search.trim()
    const timeout = window.setTimeout(() => {
      if (nextSearch !== appliedSearch) {
        setAppliedSearch(nextSearch)
        setPage(1)
      }
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [appliedSearch, catalog, catalogReady, search])

  useEffect(() => {
    if (!catalog || !catalogReady) return

    const url = new URL(window.location.href)
    const params = url.searchParams
    const queryValues: [string, string | null][] = [
      ["search", appliedSearch || null],
      [
        "category",
        selectedCategory === "All packages" ? null : selectedCategory,
      ],
      ["minPrice", minimumPrice === null ? null : String(minimumPrice)],
      ["maxPrice", maximumPrice === null ? null : String(maximumPrice)],
      ["sort", sortOrder === "recent" ? null : sortOrder],
      ["page", page <= 1 ? null : String(page)],
    ]

    for (const [key, value] of queryValues) {
      if (value) params.set(key, value)
      else params.delete(key)
    }

    const queryString = params.toString()
    const nextUrl = `${url.pathname}${queryString ? `?${queryString}` : ""}${url.hash}`
    window.history.replaceState(window.history.state, "", nextUrl)
  }, [
    appliedSearch,
    catalog,
    catalogReady,
    maximumPrice,
    minimumPrice,
    page,
    selectedCategory,
    sortOrder,
  ])

  useEffect(() => {
    if (!catalogReady) return
    const controller = new AbortController()

    async function loadPackages() {
      try {
        const result = await fetchPublicPackages(request, controller.signal)

        setPackages(result.packages)
        setPagination(result.pagination)
        setFacets(result.facets)
        setPage(result.pagination.page)
        setRequestError(null)
        setLoadedRequestKey(requestKey)
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setRequestError({
            key: requestKey,
            message:
              loadError instanceof Error
                ? loadError.message
                : "Could not load catering packages",
          })
        }
      }
    }

    void loadPackages()

    return () => {
      controller.abort()
    }
  }, [catalogReady, endpoint, request, requestKey])

  const resetFilters = () => {
    setSearch("")
    setAppliedSearch("")
    setSelectedCategory("All packages")
    setMinimumPrice(null)
    setMaximumPrice(null)
    setSortOrder("recent")
    setPage(1)
  }

  const packageGrid = packages.length ? (
    <motion.div
      key={`${endpoint}-${retryCount}`}
      variants={gridVariants}
      initial={prefersReducedMotion ? false : "hidden"}
      animate="visible"
      className={`grid gap-4 ${
        catalog
          ? "sm:grid-cols-2 xl:grid-cols-3"
          : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      }`}
    >
      {packages.map((cateringPackage) => (
        <motion.div
          key={cateringPackage.id}
          variants={cardVariants}
          whileHover={prefersReducedMotion ? undefined : { y: -4 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
        >
          <CateringPackageCard
            cateringPackage={cateringPackage}
            variant={catalog ? "compact" : "standard"}
          />
        </motion.div>
      ))}
    </motion.div>
  ) : (
    <div className="rounded-2xl border border-dashed border-[var(--feastora-border)] bg-white/70 px-6 py-14 text-center">
      <p className="text-sm font-semibold text-[var(--feastora-ink)]">
        {catalog
          ? "No packages match those filters"
          : "New menus are on their way"}
      </p>
      <p className="mt-2 text-xs text-[var(--feastora-muted)]">
        {catalog
          ? "Try changing your search or clearing the selected filters."
          : "Check back soon to explore our catering packages."}
      </p>
      {catalog && (
        <button
          type="button"
          onClick={resetFilters}
          className="mt-4 text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  )

  const packagesState = isLoading ? (
    <div
      role="status"
      className="flex min-h-56 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
    >
      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      Finding packages...
    </div>
  ) : error ? (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-white/70 px-6 text-center">
      <p className="text-sm font-semibold text-[var(--feastora-ink)]">
        Packages are temporarily unavailable
      </p>
      <p className="mt-2 max-w-md text-xs leading-5 text-[var(--feastora-muted)]">
        {error}
      </p>
      <button
        type="button"
        onClick={() => {
          setRetryCount((count) => count + 1)
        }}
        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Try again
      </button>
    </div>
  ) : (
    packageGrid
  )

  return (
    <section
      id={id}
      className={`relative isolate overflow-hidden ${
        catalog ? "bg-[#fbf6ec] py-8 sm:py-10" : "py-16 sm:py-20 lg:py-24"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.1),transparent_68%)]"
      />
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        {catalog ? (
          <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="rounded-2xl border border-[#eee5d7] bg-[#fffdf8] p-4 shadow-[0_8px_24px_rgba(27,39,30,0.04)]">
              <div className="flex items-center justify-between border-b border-[#eee5d7] pb-3">
                <h2 className="text-sm font-bold text-[var(--feastora-ink)]">
                  Refine menu
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[10px] font-semibold text-[var(--feastora-accent-deep)] hover:underline"
                >
                  Reset
                </button>
              </div>

              <label className="mt-4 block text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-ink-soft)] uppercase">
                Search
                <span className="relative mt-2 block">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[var(--feastora-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value)
                    }}
                    placeholder="Package name..."
                    maxLength={100}
                    className="h-10 w-full rounded-lg border border-[#e9e1d5] bg-white pr-3 pl-9 text-xs font-normal text-[var(--feastora-ink)] transition outline-none focus:border-[var(--feastora-accent-deep)] focus:ring-2 focus:ring-[var(--feastora-accent)]/20"
                  />
                </span>
              </label>

              <fieldset className="mt-5">
                <legend className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-ink-soft)] uppercase">
                  Category
                </legend>
                <div className="mt-2 space-y-1">
                  {categoryOptions.map(({ name, count }) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={selectedCategory === name}
                      onClick={() => {
                        setSelectedCategory(name)
                        setPage(1)
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        selectedCategory === name
                          ? "bg-[#eaf2eb] font-semibold text-[var(--feastora-ink)]"
                          : "text-[var(--feastora-muted)] hover:bg-[#f5f1e9] hover:text-[var(--feastora-ink)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`size-1.5 rounded-full ${
                            selectedCategory === name
                              ? "bg-[var(--feastora-accent-deep)]"
                              : "bg-[#c6cfc5]"
                          }`}
                        />
                        {name}
                      </span>
                      <span className="text-[10px] text-[var(--feastora-muted)]">
                        {count}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-5 border-t border-[#eee5d7] pt-4">
                <legend className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-ink-soft)] uppercase">
                  Price per person
                </legend>
                <label className="mt-3 block text-[10px] text-[var(--feastora-muted)]">
                  Minimum · ৳{selectedMinimumPrice.toLocaleString("en-BD")}
                  <input
                    type="range"
                    min={facets?.minPrice ?? 0}
                    max={facets?.maxPrice ?? 0}
                    value={selectedMinimumPrice}
                    onChange={(event) => {
                      const min = Number(event.target.value)
                      setMinimumPrice(min)
                      if (selectedMaximumPrice < min) setMaximumPrice(min)
                      setPage(1)
                    }}
                    className="mt-1.5 h-1.5 w-full cursor-pointer accent-[var(--feastora-accent-deep)]"
                    aria-label="Minimum package price"
                  />
                </label>
                <label className="mt-3 block text-[10px] text-[var(--feastora-muted)]">
                  Maximum · ৳{selectedMaximumPrice.toLocaleString("en-BD")}
                  <input
                    type="range"
                    min={facets?.minPrice ?? 0}
                    max={facets?.maxPrice ?? 0}
                    value={selectedMaximumPrice}
                    onChange={(event) => {
                      const max = Number(event.target.value)
                      setMaximumPrice(max)
                      if (selectedMinimumPrice > max) setMinimumPrice(max)
                      setPage(1)
                    }}
                    className="mt-1.5 h-1.5 w-full cursor-pointer accent-[var(--feastora-accent-deep)]"
                    aria-label="Maximum package price"
                  />
                </label>
              </fieldset>
            </aside>

            <div className="min-w-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--feastora-muted)]">
                  <span className="font-bold text-[var(--feastora-ink)]">
                    {pagination.total} packages
                  </span>{" "}
                  for your next gathering
                </p>
                <label className="flex items-center gap-2 self-start text-[10px] font-semibold text-[var(--feastora-muted)] sm:self-auto">
                  Sort by
                  <select
                    value={sortOrder}
                    onChange={(event) => {
                      if (isPublicPackagesSort(event.target.value)) {
                        setSortOrder(event.target.value)
                        setPage(1)
                      }
                    }}
                    className="h-9 rounded-lg border border-[#e9e1d5] bg-[#fffdf8] px-3 text-xs text-[var(--feastora-ink)] outline-none focus:border-[var(--feastora-accent-deep)]"
                  >
                    <option value="recent">Recently updated</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                  </select>
                </label>
              </div>

              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {categoryOptions.slice(0, 5).map(({ name }) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={selectedCategory === name}
                    onClick={() => {
                      setSelectedCategory(name)
                      setPage(1)
                    }}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                      selectedCategory === name
                        ? "border-[var(--feastora-ink)] bg-[var(--feastora-ink)] text-white"
                        : "border-[#dfe5dc] bg-[#f7faf4] text-[var(--feastora-ink-soft)] hover:border-[var(--feastora-mint)]"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              <div className="mt-4">{packagesState}</div>

              {!isLoading && !error && pagination.totalPages > 1 && (
                <nav
                  aria-label="Package pages"
                  className="mt-6 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => {
                      setPage((current) => Math.max(1, current - 1))
                    }}
                    className="flex size-8 items-center justify-center rounded-lg border border-[#e9e1d5] bg-[#fffdf8] text-[var(--feastora-ink)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-8 text-center text-xs font-semibold text-[var(--feastora-ink)]">
                    {page} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      setPage((current) =>
                        Math.min(pagination.totalPages, current + 1)
                      )
                    }}
                    className="flex size-8 items-center justify-center rounded-lg border border-[#e9e1d5] bg-[#fffdf8] text-[var(--feastora-ink)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase sm:text-xs dark:text-[var(--feastora-accent-bright)]">
                  <UtensilsCrossed className="size-4" aria-hidden="true" />
                  Feastora catering
                </p>
                <h2 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-4xl lg:text-5xl dark:text-[var(--feastora-white)]">
                  {title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--feastora-muted)] sm:text-base dark:text-[#a7b7c8]">
                  {description}
                </p>
              </div>
              {limit && (
                <Link
                  href="/packages"
                  className="group inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-[var(--feastora-ink)] transition-colors hover:text-[var(--feastora-accent-deep)] sm:self-auto dark:text-[var(--feastora-white)] dark:hover:text-[var(--feastora-accent-bright)]"
                >
                  Explore all packages
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>
            <div className="mt-8">{packagesState}</div>
          </div>
        )}
      </div>
    </section>
  )
}
