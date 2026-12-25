"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  Heart,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react"

import { CateringPackageCard } from "@/components/public/packages/catering-package-card"
import { fetchSavedPackages } from "@/lib/customer/saved-packages-api"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { SAVED_PACKAGES_EVENT } from "@/lib/shared/saved-packages"
import { cn } from "@/lib/shared/utils"

export default function CustomerSavedPackagesPage() {
  const prefersReducedMotion = useReducedMotion()
  const [packages, setPackages] = useState<PublicCateringPackage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")

  const load = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true)
    else setIsRefreshing(true)
    try {
      const result = await fetchSavedPackages()
      setPackages(result.packages)
      setError(null)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your saved packages"
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => load(true))
    const onSavedChange = () => {
      void load(false)
    }
    window.addEventListener(SAVED_PACKAGES_EVENT, onSavedChange)
    return () => window.removeEventListener(SAVED_PACKAGES_EVENT, onSavedChange)
  }, [load])

  const categories = useMemo(() => {
    const unique = new Set<string>()
    for (const pkg of packages) {
      if (pkg.category?.trim()) unique.add(pkg.category.trim())
    }
    return ["All", ...[...unique].sort((a, b) => a.localeCompare(b))]
  }, [packages])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return packages.filter((pkg) => {
      if (selectedCategory !== "All" && pkg.category !== selectedCategory) {
        return false
      }
      if (!q) return true
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q)
      )
    })
  }, [packages, search, selectedCategory])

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
              : { x: [0, 12, 0], y: [0, -8, 0] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.18),transparent_68%)]"
          animate={
            prefersReducedMotion
              ? undefined
              : { x: [0, -10, 0], y: [0, 8, 0] }
          }
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-sm">
              <Heart
                className="size-3.5 fill-[var(--feastora-accent-bright)] text-[var(--feastora-accent-bright)]"
                aria-hidden="true"
              />
              {packages.length} saved{" "}
              {packages.length === 1 ? "package" : "packages"}
            </div>
            <h1 className="mt-4 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-[38px]">
              Your saved{" "}
              <span className="text-[var(--feastora-accent-bright)] italic">
                favorites
              </span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Packages you’ve hearted while exploring Feastora stay here so you
              can compare menus and book anytime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void load(false)}
              disabled={isLoading || isRefreshing}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.12] disabled:opacity-60"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  (isLoading || isRefreshing) && "animate-spin"
                )}
                aria-hidden="true"
              />
              Refresh
            </button>
            <Link
              href="/packages"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-5 text-xs font-bold text-[var(--feastora-night)] shadow-[0_8px_22px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
            >
              Explore packages
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.section>

      <section className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6">
        {packages.length > 0 && (
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--feastora-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search saved packages..."
                aria-label="Search saved packages"
                className="h-10 w-full rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] pr-9 pl-10 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-[var(--feastora-muted)]"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {categories.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                        active
                          ? "bg-[var(--feastora-night)] text-white shadow-sm"
                          : "border border-[var(--feastora-border)] bg-[var(--feastora-paper)] text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                      )}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {isLoading ? (
          <div
            role="status"
            className="flex min-h-48 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading your saved packages...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#f3c9c2] bg-[#fff5f2] p-5 sm:flex-row sm:items-center"
          >
            <span className="flex items-center gap-2.5 text-sm font-medium text-[#b43e2d]">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => void load(true)}
              className="rounded-full bg-[var(--feastora-night)] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : packages.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
              <Heart className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-semibold text-[var(--feastora-ink)]">
              No saved packages yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--feastora-muted)]">
              Tap the heart icon on any catering package to keep it close for
              later.
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)]"
            >
              Browse packages
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
            <p className="text-sm font-semibold text-[var(--feastora-ink)]">
              No saved packages match your search
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setSelectedCategory("All")
              }}
              className="mt-3 rounded-full bg-[var(--feastora-night)] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((cateringPackage, index) => (
              <motion.div
                key={cateringPackage.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.34,
                  delay: prefersReducedMotion ? 0 : index * 0.04,
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
              >
                <CateringPackageCard
                  cateringPackage={cateringPackage}
                  variant="compact"
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
