"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertTriangle,
  ExternalLink,
  Eye,
  EyeOff,
  LoaderCircle,
  Package,
  Pencil,
  Store,
  Trash2,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  deleteAdminPackage,
  fetchAdminPackages,
  updateAdminPackageVisibility,
  type AdminPackageRecord,
  type AdminPackagesResponse,
} from "@/lib/admin/console-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

import { formatBdt, formatCompactBdt } from "../overview/format"
import {
  AdminConsoleSkeleton,
  AdminEmptyState,
  AdminErrorState,
  AdminHeroBanner,
  AdminPaginationBar,
  AdminSearchInput,
  AdminStatCard,
} from "./admin-ui"
import { AdminEditPackageDialog } from "./edit-package-dialog"

const VISIBILITY_TABS = [
  { value: "all", label: "All" },
  { value: "visible", label: "Visible live" },
  { value: "hidden", label: "Hidden" },
  { value: "admin-hidden", label: "By admin" },
  { value: "manager-hidden", label: "Suspended owner" },
] as const

const SORT_OPTIONS = [
  { value: "recent", label: "Recently updated" },
  { value: "bookings-high", label: "Most booked" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
] as const

const PAGE_LIMIT = 12

export function AdminPackagesPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminPackagesResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [category, setCategory] = useState("")
  const [visibility, setVisibility] = useState<string>("all")
  const [sort, setSort] = useState<string>("recent")
  const [page, setPage] = useState(1)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [packageToDelete, setPackageToDelete] =
    useState<AdminPackageRecord | null>(null)
  const [editPackageId, setEditPackageId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback(
    (params: {
      search: string
      category: string
      visibility: string
      sort: string
      page: number
    }) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      return fetchAdminPackages({ ...params, limit: PAGE_LIMIT }, controller.signal)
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
              : "Could not load packages"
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
      category: "",
      visibility: "all",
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
      category: string
      visibility: string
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
      triggerQuery({
        search: trimmed,
        category,
        visibility,
        sort,
        page: 1,
      })
    }, 300)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    setPage(1)
    triggerQuery({ search: trimmed, category, visibility, sort, page: 1 })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setPage(1)
    triggerQuery({ search: "", category, visibility, sort, page: 1 })
  }

  function handleReset() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    setCategory("")
    setVisibility("all")
    setSort("recent")
    setPage(1)
    triggerQuery({
      search: "",
      category: "",
      visibility: "all",
      sort: "recent",
      page: 1,
    })
  }

  async function handleToggleVisibility(pkg: AdminPackageRecord) {
    const nextHidden = !pkg.adminHidden
    setTogglingId(pkg.id)
    try {
      const result = await updateAdminPackageVisibility(pkg.id, {
        hidden: nextHidden,
      })
      if (nextHidden) {
        toast.success(`"${pkg.name}" is now hidden from the entire site.`)
      } else if (result.managerSuspended) {
        toast.info(
          `Admin hide removed for "${pkg.name}", but it stays hidden while its manager is suspended.`
        )
      } else {
        toast.success(`"${pkg.name}" is now visible on the public site.`)
      }
      triggerQuery({
        search: activeSearch,
        category,
        visibility,
        sort,
        page,
      })
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not update package visibility"
      )
    } finally {
      setTogglingId(null)
    }
  }

  async function confirmDelete() {
    if (!packageToDelete) return
    setIsDeleting(true)
    try {
      await deleteAdminPackage(packageToDelete.id)
      toast.success(`"${packageToDelete.name}" has been deleted.`)
      setPackageToDelete(null)
      triggerQuery({
        search: activeSearch,
        category,
        visibility,
        sort,
        page,
      })
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete package"
      )
    } finally {
      setIsDeleting(false)
    }
  }

  const stats = data?.stats
  const packages = data?.packages ?? []
  const pagination = data?.pagination
  const hasFilters =
    Boolean(activeSearch) ||
    Boolean(category) ||
    visibility !== "all" ||
    sort !== "recent"

  return (
    <div className="space-y-6 sm:space-y-7">
      <AdminHeroBanner
        eyebrow="Admin console · Marketplace moderation"
        title="Catering"
        accent="packages"
        description="Hide or restore any package across the entire site, monitor packages hidden by manager suspensions, and moderate listings."
        icon={Store}
        isBusy={isInitialLoading || isFetching}
        onRefresh={() =>
          triggerQuery({
            search: activeSearch,
            category,
            visibility,
            sort,
            page,
          })
        }
      />

      {isInitialLoading ? (
        <AdminConsoleSkeleton />
      ) : error && !data ? (
        <AdminErrorState
          title="Could not load packages"
          message={error}
          onRetry={() => {
            setIsInitialLoading(true)
            void runFetch({
              search: activeSearch,
              category,
              visibility,
              sort,
              page,
            })
          }}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total packages"
              value={stats.total.toLocaleString("en-BD")}
              hint={`${data.categories.length} active categories`}
              icon={Package}
              iconClass="bg-white/10 text-[#7ef0dd]"
              featured
              index={0}
            />
            <AdminStatCard
              label="Visible live"
              value={stats.visible.toLocaleString("en-BD")}
              hint="Shown on public marketplace"
              icon={Eye}
              iconClass="bg-[var(--feastora-mint-tint)] text-[#0f6457]"
              index={1}
            />
            <AdminStatCard
              label="Hidden packages"
              value={stats.hidden.toLocaleString("en-BD")}
              hint={`${stats.adminHidden} by admin · ${stats.managerHidden} suspended owner`}
              icon={EyeOff}
              iconClass="bg-[#fff0ed] text-[#b43e2d]"
              index={2}
            />
            <AdminStatCard
              label="Avg price / person"
              value={formatCompactBdt(stats.averagePriceBdt)}
              hint="Across entire package catalog"
              icon={Wallet}
              iconClass="bg-[#edf2fd] text-[#2f52a3]"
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
                placeholder="Search package, category, or manager..."
                ariaLabel="Search packages on server"
                isFetching={isFetching}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={visibility}
                  onChange={(event) => {
                    const nextVis = event.target.value
                    setVisibility(nextVis)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      category,
                      visibility: nextVis,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter package visibility"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  {VISIBILITY_TABS.map((tab) => (
                    <option key={tab.value} value={tab.value}>
                      {tab.label}
                    </option>
                  ))}
                </select>

                <select
                  value={category}
                  onChange={(event) => {
                    const nextCat = event.target.value
                    setCategory(nextCat)
                    setPage(1)
                    triggerQuery({
                      search: activeSearch,
                      category: nextCat,
                      visibility,
                      sort,
                      page: 1,
                    })
                  }}
                  aria-label="Filter by category"
                  className="h-9 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
                >
                  <option value="">All categories</option>
                  {data.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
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
                      category,
                      visibility,
                      sort: nextSort,
                      page: 1,
                    })
                  }}
                  aria-label="Sort packages"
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

            {packages.length ? (
              <>
                <div
                  className={cn(
                    "mt-6 grid gap-4 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3",
                    isFetching && "opacity-60"
                  )}
                >
                  {packages.map((pkg, index) => {
                    const safeImage = getSafeProfileImageUrl(pkg.imageUrl)
                    const isToggling = togglingId === pkg.id

                    return (
                      <motion.article
                        key={pkg.id}
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, y: 12 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.34,
                          delay: prefersReducedMotion ? 0 : index * 0.03,
                        }}
                        whileHover={
                          prefersReducedMotion ? undefined : { y: -3 }
                        }
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/45 transition-shadow hover:bg-white hover:shadow-[0_14px_32px_rgba(16,24,39,0.08)]"
                      >
                        <div className="relative h-40 w-full overflow-hidden bg-[var(--feastora-paper-soft)]">
                          {safeImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={safeImage}
                              alt={pkg.name}
                              className={cn(
                                "size-full object-cover transition-transform duration-500 group-hover:scale-105",
                                pkg.isHidden && "opacity-75 grayscale-[35%]"
                              )}
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#17263a_0%,#243c57_100%)] text-white/60">
                              <UtensilsCrossed
                                className="size-8"
                                aria-hidden="true"
                              />
                            </div>
                          )}
                          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[var(--feastora-night)]/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                              {pkg.category}
                            </span>
                            {pkg.managerSuspended ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef2f2]/95 px-2.5 py-1 text-[10px] font-bold text-[#b91c1c] backdrop-blur-sm">
                                <EyeOff className="size-3" aria-hidden="true" />
                                Owner suspended
                              </span>
                            ) : pkg.adminHidden ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5f2]/95 px-2.5 py-1 text-[10px] font-bold text-[#b43e2d] backdrop-blur-sm">
                                <EyeOff className="size-3" aria-hidden="true" />
                                Hidden by admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f7f3]/95 px-2.5 py-1 text-[10px] font-bold text-[#0f6457] backdrop-blur-sm">
                                <Eye className="size-3" aria-hidden="true" />
                                Live
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="truncate font-serif text-lg font-semibold text-[var(--feastora-ink)]">
                            {pkg.name}
                          </h3>
                          <p className="mt-1 truncate text-xs text-[var(--feastora-muted)]">
                            by{" "}
                            <span className="font-semibold text-[var(--feastora-ink-soft)]">
                              {pkg.managerName}
                            </span>
                            {pkg.managerSuspended && " (suspended)"}
                          </p>

                          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[var(--feastora-border)] bg-white p-2.5 text-center text-xs">
                            <div>
                              <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                                Per person
                              </p>
                              <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                                {formatBdt(pkg.pricePerPerson).replace("BDT ", "৳")}
                              </p>
                            </div>
                            <div className="border-x border-[var(--feastora-border)]">
                              <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                                Min guests
                              </p>
                              <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                                {pkg.minimumGuests}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                                Bookings
                              </p>
                              <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                                {pkg.bookingCount}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleToggleVisibility(pkg)}
                                disabled={isToggling}
                                className={cn(
                                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition disabled:opacity-60",
                                  pkg.adminHidden
                                    ? "bg-[#0f6457] text-white hover:bg-[#0c5247]"
                                    : "border border-[#f3c9c2] bg-[#fff5f2] text-[#b43e2d] hover:bg-[#ff6b57] hover:text-[var(--feastora-night)]"
                                )}
                              >
                                {isToggling ? (
                                  <LoaderCircle
                                    className="size-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : pkg.adminHidden ? (
                                  <Eye className="size-3" aria-hidden="true" />
                                ) : (
                                  <EyeOff
                                    className="size-3"
                                    aria-hidden="true"
                                  />
                                )}
                                {pkg.adminHidden ? "Unhide" : "Hide"}
                              </button>

                              <button
                                type="button"
                                onClick={() => setEditPackageId(pkg.id)}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-white px-2.5 text-[11px] font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                              >
                                <Pencil className="size-3" aria-hidden="true" />
                                Edit
                              </button>

                              {pkg.managerSuspended ? (
                                <Link
                                  href="/dashboard/admin/managers"
                                  className="inline-flex h-8 items-center rounded-full border border-[var(--feastora-border)] bg-white px-2.5 text-[11px] font-semibold text-[var(--feastora-ink-soft)] hover:border-[var(--feastora-accent)]"
                                >
                                  Owner
                                </Link>
                              ) : !pkg.isHidden ? (
                                <Link
                                  href={`/packages/${encodeURIComponent(pkg.id)}`}
                                  target="_blank"
                                  aria-label={`View ${pkg.name} live`}
                                  className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                                >
                                  <ExternalLink
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                </Link>
                              ) : null}
                            </div>

                            <button
                              type="button"
                              onClick={() => setPackageToDelete(pkg)}
                              aria-label={`Delete ${pkg.name}`}
                              className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-muted)] transition hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    )
                  })}
                </div>

                {pagination && (
                  <AdminPaginationBar
                    pagination={pagination}
                    noun={["package", "packages"]}
                    activeSearch={activeSearch}
                    isFetching={isFetching}
                    onPageChange={(nextPage) => {
                      setPage(nextPage)
                      triggerQuery({
                        search: activeSearch,
                        category,
                        visibility,
                        sort,
                        page: nextPage,
                      })
                    }}
                  />
                )}
              </>
            ) : (
              <AdminEmptyState
                icon={Store}
                title={
                  hasFilters
                    ? "No packages match your filters"
                    : "No packages published yet"
                }
                description={
                  hasFilters
                    ? "Try a different search term or reset your active filters."
                    : "Published catering packages from managers will appear here."
                }
                onReset={hasFilters ? handleReset : undefined}
              />
            )}
          </motion.section>
        </>
      ) : null}

      <Dialog
        open={Boolean(packageToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPackageToDelete(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {packageToDelete && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
                    <AlertTriangle className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <DialogTitle className="font-serif text-xl font-semibold">
                      Delete package?
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      This removes the package from the marketplace permanently.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <p className="rounded-xl border border-[var(--feastora-border)] bg-white p-3.5 text-xs leading-5 text-[var(--feastora-ink-soft)]">
                You are about to delete{" "}
                <strong className="text-[var(--feastora-ink)]">
                  {packageToDelete.name}
                </strong>{" "}
                by {packageToDelete.managerName}. Existing booking records
                will remain preserved.
              </p>
              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setPackageToDelete(null)}
                  disabled={isDeleting}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void confirmDelete()}
                  disabled={isDeleting}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#dc2626] px-5 text-xs font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
                >
                  {isDeleting ? (
                    <LoaderCircle
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  )}
                  Delete package
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AdminEditPackageDialog
        packageId={editPackageId}
        categories={data?.categories ?? []}
        onOpenChange={(open) => {
          if (!open) setEditPackageId(null)
        }}
        onSaved={() =>
          triggerQuery({
            search: activeSearch,
            category,
            visibility,
            sort,
            page,
          })
        }
      />
    </div>
  )
}
