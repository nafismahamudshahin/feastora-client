"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertTriangle,
  ArrowUpRight,
  Crown,
  EyeOff,
  LoaderCircle,
  Package,
  Pencil,
  Plus,
  Tags,
  Trash2,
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
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  type AdminCategoriesResponse,
  type AdminCategoryRecord,
} from "@/lib/admin/console-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

import { formatCompactBdt } from "../overview/format"
import {
  AdminConsoleSkeleton,
  AdminEmptyState,
  AdminErrorState,
  AdminHeroBanner,
  AdminSearchInput,
  AdminStatCard,
} from "./admin-ui"

const SORT_OPTIONS = [
  { value: "packages-high", label: "Most packages" },
  { value: "bookings-high", label: "Most booked" },
  { value: "revenue-high", label: "Highest revenue" },
  { value: "name", label: "Name (A–Z)" },
] as const

const BAR_GRADIENTS = [
  "from-[#17263a] to-[#304c6d]",
  "from-[#ff6b57] to-[#ff9885]",
  "from-[#22a691] to-[#3bcbb5]",
  "from-[#5b83d7] to-[#84a4e6]",
  "from-[#e0a14a] to-[#edc07c]",
  "from-[#8b5cf6] to-[#b89cf7]",
]

export function AdminCategoriesPageView() {
  const prefersReducedMotion = useReducedMotion()
  const [data, setData] = useState<AdminCategoriesResponse | null>(null)
  const [searchInput, setSearchInput] = useState("")
  const [activeSearch, setActiveSearch] = useState("")
  const [sort, setSort] = useState<string>("packages-high")
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<AdminCategoryRecord | null>(null)
  const [newName, setNewName] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newImageUrl, setNewImageUrl] = useState("")
  const [newIcon, setNewIcon] = useState("")
  const [createError, setCreateError] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const debounceRef = useRef<number | null>(null)

  const runFetch = useCallback((params: { search: string; sort: string }) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    return fetchAdminCategories(params, controller.signal)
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
            : "Could not load categories"
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false)
          setIsFetching(false)
        }
      })
  }, [])

  useEffect(() => {
    void runFetch({ search: "", sort: "packages-high" })
    return () => {
      abortRef.current?.abort()
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    }
  }, [runFetch])

  const triggerQuery = useCallback(
    (next: { search: string; sort: string }) => {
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
      triggerQuery({ search: trimmed, sort })
    }, 300)
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    const trimmed = searchInput.trim()
    setActiveSearch(trimmed)
    triggerQuery({ search: trimmed, sort })
  }

  function handleClearSearch() {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    setSearchInput("")
    setActiveSearch("")
    triggerQuery({ search: "", sort })
  }

  async function handleCreateSubmit(event: React.FormEvent) {
    event.preventDefault()
    setCreateError(null)
    const trimmedName = newName.trim()
    if (trimmedName.length < 2) {
      setCreateError("Category name must be at least 2 characters.")
      return
    }
    const trimmedImage = newImageUrl.trim()
    if (trimmedImage && !getSafeProfileImageUrl(trimmedImage)) {
      setCreateError("Enter a valid HTTP or HTTPS image URL.")
      return
    }

    setIsCreating(true)
    try {
      if (editingCategory && editingCategory.id) {
        const updated = await updateAdminCategory(editingCategory.id, {
          name: trimmedName,
          description: newDescription.trim(),
          imageUrl: trimmedImage,
          icon: newIcon.trim(),
        })
        toast.success(`Category "${updated.name}" updated.`)
      } else {
        const created = await createAdminCategory({
          name: trimmedName,
          description: newDescription.trim(),
          imageUrl: trimmedImage,
          icon: newIcon.trim(),
          ...(editingCategory ? { upsertMetadata: true } : {}),
        })
        toast.success(
          editingCategory
            ? `Category "${created.name}" updated.`
            : `Category "${created.name}" created.`
        )
      }
      setNewName("")
      setNewDescription("")
      setNewImageUrl("")
      setNewIcon("")
      setEditingCategory(null)
      setCreateOpen(false)
      triggerQuery({ search: activeSearch, sort })
    } catch (requestError: unknown) {
      setCreateError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save category"
      )
    } finally {
      setIsCreating(false)
    }
  }

  async function handleDeleteCategory(category: AdminCategoryRecord) {
    if (!category.id) return
    setDeletingId(category.id)
    try {
      await deleteAdminCategory(category.id)
      toast.success(`Category "${category.name}" deleted.`)
      triggerQuery({ search: activeSearch, sort })
    } catch (requestError: unknown) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete category"
      )
    } finally {
      setDeletingId(null)
    }
  }

  const stats = data?.stats
  const categories = data?.categories ?? []
  const maxPackages = Math.max(
    ...categories.map((cat) => cat.packageCount),
    1
  )

  return (
    <div className="space-y-6 sm:space-y-7">
      <AdminHeroBanner
        eyebrow="Admin console · Catalog taxonomy"
        title="Package"
        accent="categories"
        description="Create new catering categories and analyze package supply, price spread, booking volume, and paid revenue."
        icon={Tags}
        isBusy={isInitialLoading || isFetching}
        onRefresh={() => triggerQuery({ search: activeSearch, sort })}
        extraAction={
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null)
              setNewName("")
              setNewDescription("")
              setNewImageUrl("")
              setNewIcon("")
              setCreateError(null)
              setCreateOpen(true)
            }}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/[0.12] px-4 text-xs font-bold text-white transition hover:border-white/35 hover:bg-white/[0.18]"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New category
          </button>
        }
      />

      {isInitialLoading ? (
        <AdminConsoleSkeleton />
      ) : error && !data ? (
        <AdminErrorState
          title="Could not load categories"
          message={error}
          onRetry={() => {
            setIsInitialLoading(true)
            void runFetch({ search: activeSearch, sort })
          }}
        />
      ) : stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AdminStatCard
              label="Total categories"
              value={stats.totalCategories.toLocaleString("en-BD")}
              hint="Active across Feastora catalog"
              icon={Tags}
              iconClass="bg-white/10 text-[#7ef0dd]"
              featured
              index={0}
            />
            <AdminStatCard
              label="Total packages"
              value={stats.totalPackages.toLocaleString("en-BD")}
              hint="Categorized catering listings"
              icon={Package}
              iconClass="bg-[var(--feastora-mint-tint)] text-[#0f6457]"
              index={1}
            />
            <AdminStatCard
              label="Avg price / person"
              value={formatCompactBdt(stats.averagePriceBdt)}
              hint="Platform-wide average rate"
              icon={Wallet}
              iconClass="bg-[#edf2fd] text-[#2f52a3]"
              index={2}
            />
            <AdminStatCard
              label="Top category"
              value={stats.topCategoryName ?? "—"}
              hint={
                stats.topCategoryName
                  ? `${stats.topCategoryBookings.toLocaleString("en-BD")} bookings`
                  : "No bookings yet"
              }
              icon={Crown}
              iconClass="bg-[#fdf3e3] text-[#8a5912]"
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
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <AdminSearchInput
                value={searchInput}
                onChange={handleSearchChange}
                onSubmit={handleSearchSubmit}
                onClear={handleClearSearch}
                placeholder="Search category name..."
                ariaLabel="Search categories on server"
                isFetching={isFetching}
              />

              <select
                value={sort}
                onChange={(event) => {
                  const nextSort = event.target.value
                  setSort(nextSort)
                  triggerQuery({ search: activeSearch, sort: nextSort })
                }}
                aria-label="Sort categories"
                className="h-10 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 text-xs font-semibold text-[var(--feastora-ink-soft)] outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {categories.length ? (
              <div
                className={cn(
                  "mt-6 grid gap-4 transition-opacity duration-200 sm:grid-cols-2 xl:grid-cols-3",
                  isFetching && "opacity-60"
                )}
              >
                {categories.map((cat, index) => {
                  const sharePct =
                    cat.packageCount > 0
                      ? Math.max(
                          8,
                          Math.round((cat.packageCount / maxPackages) * 100)
                        )
                      : 0
                  const canDelete =
                    cat.isCustom && Boolean(cat.id) && cat.packageCount === 0
                  const isDeleting = deletingId === cat.id

                  return (
                    <motion.div
                      key={cat.id ?? cat.name}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.34,
                        delay: prefersReducedMotion ? 0 : index * 0.04,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      className="flex flex-col justify-between rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/55 p-5 transition-shadow hover:bg-white hover:shadow-[0_14px_32px_rgba(16,24,39,0.08)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            {getSafeProfileImageUrl(cat.imageUrl) ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={getSafeProfileImageUrl(cat.imageUrl) ?? ""}
                                alt={cat.name}
                                className="size-11 shrink-0 rounded-xl border border-[var(--feastora-border)] object-cover"
                              />
                            ) : cat.icon ? (
                              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[var(--feastora-border)] bg-white text-lg">
                                {cat.icon}
                              </span>
                            ) : null}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                                  {cat.name}
                                </h3>
                                {cat.isCustom && (
                                  <span className="rounded-full bg-[var(--feastora-mint-tint)] px-2 py-0.5 text-[10px] font-bold text-[#0f6457]">
                                    Custom
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-[var(--feastora-muted)] tabular-nums">
                                {cat.packageCount}{" "}
                                {cat.packageCount === 1 ? "package" : "packages"}
                                {cat.hiddenCount > 0 && (
                                  <span className="ml-2 inline-flex items-center gap-1 font-semibold text-[#b43e2d]">
                                    <EyeOff className="size-3" aria-hidden="true" />
                                    {cat.hiddenCount} hidden
                                  </span>
                                )}
                              </p>
                              {cat.description && (
                                <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-[var(--feastora-muted)]">
                                  {cat.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategory(cat)
                                setNewName(cat.name)
                                setNewDescription(cat.description ?? "")
                                setNewImageUrl(cat.imageUrl ?? "")
                                setNewIcon(cat.icon ?? "")
                                setCreateError(null)
                                setCreateOpen(true)
                              }}
                              aria-label={`Edit ${cat.name} category`}
                              className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteCategory(cat)}
                                disabled={isDeleting}
                                aria-label={`Delete ${cat.name} category`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-muted)] transition hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626] disabled:opacity-50"
                              >
                                {isDeleting ? (
                                  <LoaderCircle
                                    className="size-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Trash2
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                              </button>
                            )}
                            <Link
                              href={`/packages?category=${encodeURIComponent(cat.name)}`}
                              target="_blank"
                              aria-label={`View ${cat.name} packages`}
                              className="inline-flex size-8 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                            >
                              <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        </div>

                        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--feastora-paper-soft)]">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${sharePct}%` }}
                            viewport={{ once: true }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.75,
                              delay: prefersReducedMotion ? 0 : index * 0.04,
                            }}
                            className={cn(
                              "h-full rounded-full bg-gradient-to-r",
                              BAR_GRADIENTS[index % BAR_GRADIENTS.length]
                            )}
                          />
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-[var(--feastora-border)] bg-white p-3 text-center text-xs">
                        <div>
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Avg rate
                          </p>
                          <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                            {cat.packageCount > 0
                              ? `৳${cat.averagePriceBdt.toLocaleString("en-BD")}`
                              : "—"}
                          </p>
                        </div>
                        <div className="border-x border-[var(--feastora-border)]">
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Bookings
                          </p>
                          <p className="mt-0.5 font-bold text-[var(--feastora-ink)] tabular-nums">
                            {cat.bookingCount}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-[var(--feastora-muted)]">
                            Revenue
                          </p>
                          <p className="mt-0.5 truncate font-bold text-[var(--feastora-ink)] tabular-nums">
                            {formatCompactBdt(cat.revenueBdt).replace("BDT ", "৳")}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-[11px] text-[var(--feastora-muted)] tabular-nums">
                        {cat.packageCount > 0
                          ? `Price range: ৳${cat.minPriceBdt.toLocaleString("en-BD")} – ৳${cat.maxPriceBdt.toLocaleString("en-BD")} / person`
                          : "Ready for packages to be assigned"}
                      </p>
                    </motion.div>
                  )
                })}
              </div>
            ) : (
              <AdminEmptyState
                icon={Tags}
                title={
                  activeSearch
                    ? "No matching categories"
                    : "No categories found"
                }
                description={
                  activeSearch
                    ? "Try a different keyword or clear the search input."
                    : "Create your first category with the New category button above."
                }
                onReset={activeSearch ? handleClearSearch : undefined}
              />
            )}
          </motion.section>
        </>
      ) : null}

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!isCreating) {
            setCreateOpen(open)
            if (!open) setCreateError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px]">
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
                  <Tags className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <DialogTitle className="font-serif text-xl font-semibold">
                    {editingCategory ? "Edit category" : "Create new category"}
                  </DialogTitle>
                  <DialogDescription className="mt-0.5 text-xs">
                    {editingCategory
                      ? "Update category details, icon, or image."
                      : "Add a category to organize Feastora catering packages."}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-1.5">
              <label
                htmlFor="new-category-name"
                className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase"
              >
                Category name
              </label>
              <input
                id="new-category-name"
                type="text"
                maxLength={60}
                value={newName}
                onChange={(event) => {
                  setNewName(event.target.value)
                  setCreateError(null)
                }}
                placeholder="e.g. Corporate Lunch, BBQ Night, Traditional Wedding"
                className="h-11 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="new-category-description"
                  className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase"
                >
                  Description (optional)
                </label>
                <span className="text-[10px] font-medium text-[var(--feastora-muted)] tabular-nums">
                  {newDescription.length}/240
                </span>
              </div>
              <textarea
                id="new-category-description"
                rows={3}
                maxLength={240}
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                placeholder="Short note describing the events or menus in this category..."
                className="w-full resize-none rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 py-2.5 text-xs leading-5 text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-category-image"
                  className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase"
                >
                  Image URL (optional)
                </label>
                <input
                  id="new-category-image"
                  type="url"
                  value={newImageUrl}
                  onChange={(event) => {
                    setNewImageUrl(event.target.value)
                    setCreateError(null)
                  }}
                  placeholder="https://example.com/category.jpg"
                  className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 text-xs text-[var(--feastora-ink)] outline-none focus:border-[var(--feastora-accent)]"
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="new-category-icon"
                  className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase"
                >
                  Icon (emoji)
                </label>
                <input
                  id="new-category-icon"
                  type="text"
                  maxLength={32}
                  value={newIcon}
                  onChange={(event) => setNewIcon(event.target.value)}
                  placeholder="e.g. 💍"
                  className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 text-xs text-[var(--feastora-ink)] outline-none focus:border-[var(--feastora-accent)]"
                />
              </div>
            </div>

            {createError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-medium text-[#b91c1c]"
              >
                <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                {createError}
              </div>
            )}

            <DialogFooter>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                disabled={isCreating}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating || newName.trim().length < 2}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? (
                  <>
                    <LoaderCircle
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Saving...
                  </>
                ) : editingCategory ? (
                  "Save category"
                ) : (
                  <>
                    <Plus className="size-3.5" aria-hidden="true" />
                    Create category
                  </>
                )}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
