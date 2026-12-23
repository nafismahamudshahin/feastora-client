"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  BadgeCheck,
  UtensilsCrossed,
  UsersRound,
} from "lucide-react"

import type { PublicCateringPackage } from "@/lib/public/package-types"
import { fetchPublicPackage } from "@/lib/public/packages-api"
import { PackageReviews } from "@/components/public/reviews/package-reviews"

export function CateringPackageDetails({ packageId }: { packageId: string }) {
  const [cateringPackage, setCateringPackage] =
    useState<PublicCateringPackage | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicPackage(packageId, controller.signal)
      .then(setCateringPackage)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load this catering package"
        )
      })

    return () => controller.abort()
  }, [packageId])

  const packageImageStyle = cateringPackage?.imageUrl
    ? {
        backgroundImage: `linear-gradient(180deg,rgba(16,24,39,0.04),rgba(16,24,39,0.72)),url("${cateringPackage.imageUrl}")`,
      }
    : undefined

  return (
    <main className="min-h-screen bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_78%_45%,rgba(59,203,181,0.12),transparent_32%),linear-gradient(125deg,#101827_0%,#142535_55%,#101827_100%)] pt-28 pb-10 text-white sm:pt-32 sm:pb-12">
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <Link
            href="/packages"
            className="group inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
          >
            <ArrowLeft
              className="size-4 transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            />
            All catering packages
          </Link>
          <p className="mt-7 inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-bright)] uppercase">
            <UtensilsCrossed className="size-3.5" aria-hidden="true" />
            {cateringPackage?.category ?? "Package details"}
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            {cateringPackage?.name ??
              (error ? "Package unavailable" : "Loading your menu")}
          </h1>
        </div>
      </section>

      {cateringPackage ? (
        <div className="mx-auto w-full max-w-[1640px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14 lg:py-16">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] lg:gap-12">
            <div
              role="img"
              aria-label={`${cateringPackage.name} package`}
              style={packageImageStyle}
              className="relative flex min-h-[300px] overflow-hidden rounded-[28px] border border-white/60 bg-[radial-gradient(circle_at_20%_20%,rgba(255,107,87,0.6),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(59,203,181,0.4),transparent_35%),linear-gradient(135deg,#17263a,#101827)] bg-cover bg-center shadow-[0_28px_70px_rgba(16,24,39,0.18)] sm:min-h-[440px]"
            >
              <span className="absolute top-5 left-5 rounded-full border border-white/25 bg-black/25 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                {cateringPackage.category}
              </span>
              {cateringPackage.isTemporaryDemo && (
                <span className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-2 text-xs font-medium text-white backdrop-blur-md">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Sample menu
                </span>
              )}
              {!cateringPackage.imageUrl && (
                <UtensilsCrossed
                  className="absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 text-white/20"
                  aria-hidden="true"
                />
              )}
              <p className="relative mt-auto p-6 font-serif text-2xl font-semibold text-white drop-shadow sm:p-8 sm:text-3xl">
                Made for good gatherings
              </p>
            </div>

            <div className="pt-1">
              <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
                A menu to bring everyone together
              </p>
              <p className="mt-4 text-base leading-7 text-[var(--feastora-ink-soft)] sm:text-lg sm:leading-8">
                {cateringPackage.description}
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#eee5d7] bg-white p-4 shadow-[0_8px_24px_rgba(27,39,30,0.04)]">
                  <div className="flex items-center gap-2 text-[var(--feastora-accent-deep)]">
                    <CircleDollarSign className="size-4" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.12em] uppercase">
                      Price per person
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
                    ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#eee5d7] bg-white p-4 shadow-[0_8px_24px_rgba(27,39,30,0.04)]">
                  <div className="flex items-center gap-2 text-[var(--feastora-accent-deep)]">
                    <UsersRound className="size-4" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.12em] uppercase">
                      Minimum guests
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
                    {cateringPackage.minimumGuests}+
                  </p>
                </div>
              </div>

              <Link
                href={`/packages/${encodeURIComponent(cateringPackage.id)}/book`}
                className="group mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-semibold text-[var(--feastora-night)] shadow-[0_12px_30px_rgba(255,107,87,0.2)] transition hover:-translate-y-0.5 hover:bg-[var(--feastora-accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--feastora-accent)] focus-visible:outline-none"
              >
                Book this package
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <p className="mt-4 flex items-center gap-2 text-xs text-[var(--feastora-muted)]">
                <Clock3 className="size-3.5" aria-hidden="true" />
                Updated{" "}
                {new Date(cateringPackage.updatedAt).toLocaleDateString(
                  "en-BD",
                  { year: "numeric", month: "short", day: "numeric" }
                )}
              </p>
            </div>
          </div>

          <section className="mt-14 border-t border-[#e9e1d5] pt-10 sm:mt-16 sm:pt-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
                  What’s on the menu
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-4xl">
                  Included dishes
                </h2>
              </div>
              <p className="text-sm text-[var(--feastora-muted)]">
                {cateringPackage.menuItems.length} thoughtfully selected{" "}
                {cateringPackage.menuItems.length === 1 ? "item" : "items"}
              </p>
            </div>

            {cateringPackage.menuItems.length ? (
              <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {cateringPackage.menuItems.map((item, index) => (
                  <article
                    key={`${item.name}-${index}`}
                    className="rounded-2xl border border-[#eee5d7] bg-white p-5 shadow-[0_8px_24px_rgba(27,39,30,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(27,39,30,0.08)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-[#fff2ef] px-3 py-1 text-[10px] font-semibold text-[var(--feastora-accent-deep)]">
                        {item.category}
                      </span>
                      <span className="text-xs font-semibold text-[var(--feastora-muted)] tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-7 rounded-2xl border border-dashed border-[#d9d1c4] bg-white/70 p-6 text-sm text-[var(--feastora-muted)]">
                Menu details will be added soon.
              </p>
            )}
          </section>

          <p className="mt-8 flex items-center gap-2 text-xs text-[var(--feastora-muted)]">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Package details may be updated by the catering manager.
          </p>
          <PackageReviews packageId={cateringPackage.id} />
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[1640px] px-5 py-16 sm:px-8 lg:px-14">
          <div
            className={`rounded-3xl border bg-white p-8 text-center shadow-[0_12px_36px_rgba(16,24,39,0.06)] ${
              error ? "border-[#f3c9c2]" : "animate-pulse border-[#eee5d7]"
            }`}
          >
            <p className="font-semibold text-[var(--feastora-ink)]">
              {error ? "We couldn’t find this package" : "Loading package…"}
            </p>
            {error && (
              <>
                <p className="mt-2 text-sm text-[var(--feastora-muted)]">
                  {error}
                </p>
                <Link
                  href="/packages"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Browse all packages
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
