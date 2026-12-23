"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Heart, LoaderCircle } from "lucide-react"

import { CateringPackageCard } from "@/components/public/packages/catering-package-card"
import {
  EmptyState,
  PageIntro,
  Panel,
} from "@/components/shared/dashboard/dashboard-primitives"
import { fetchSavedPackages } from "@/lib/customer/saved-packages-api"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { SAVED_PACKAGES_EVENT } from "@/lib/shared/saved-packages"

export default function CustomerSavedPackagesPage() {
  const [packages, setPackages] = useState<PublicCateringPackage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (showLoader = false) => {
    if (showLoader) setIsLoading(true)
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
      if (showLoader) setIsLoading(false)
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

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="CUSTOMER DASHBOARD"
        title="Your favorite feasts, all in one place."
        description="Packages you saved are kept here so you can revisit menus whenever you're planning your next gathering."
        action={
          <Link
            href="/packages"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-[var(--feastora-accent)] px-5 text-sm font-semibold text-[var(--feastora-night)] transition hover:bg-[var(--feastora-accent-hover)] sm:self-auto"
          >
            Explore packages
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <Panel
        title={`Saved packages${packages.length ? ` (${packages.length})` : ""}`}
        description="Menus you've hearted while exploring Feastora."
        icon={Heart}
      >
        {isLoading ? (
          <p
            role="status"
            className="flex items-center gap-2 text-sm text-[var(--feastora-muted)]"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading your saved packages...
          </p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : packages.length === 0 ? (
          <div>
            <EmptyState
              title="No saved packages yet"
              description="Tap the heart on any package to keep it close for later."
              icon={Heart}
            />
            <Link
              href="/packages"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
            >
              Browse packages
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {packages.map((cateringPackage) => (
              <CateringPackageCard
                key={cateringPackage.id}
                cateringPackage={cateringPackage}
                variant="compact"
              />
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}
