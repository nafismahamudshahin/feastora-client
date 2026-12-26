"use client"

import { useEffect, useState, type MouseEvent } from "react"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  Heart,
  MapPin,
  Phone,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react"
import { PackageReviews } from "@/components/public/reviews/package-reviews"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { usePackageSave } from "@/components/shared/use-package-save"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { fetchPublicPackage } from "@/lib/public/packages-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

const reveal = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

export function CateringPackageDetails({ packageId }: { packageId: string }) {
  const [cateringPackage, setCateringPackage] =
    useState<PublicCateringPackage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const prefersReducedMotion = useReducedMotion()
  const { isSaved, toggleSave } = usePackageSave(
    packageId,
    cateringPackage?.name ?? "Package"
  )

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

  function handleSave(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    toggleSave()
  }

  const galleryImages = (() => {
    const urls = [
      ...(cateringPackage?.imageUrl ? [cateringPackage.imageUrl] : []),
      ...(Array.isArray(cateringPackage?.imageUrls)
        ? cateringPackage.imageUrls
        : []),
    ]
    return [...new Set(urls.map((url) => getSafeProfileImageUrl(url)).filter((url): url is string => Boolean(url)))]
  })()
  const activeImageUrl = galleryImages[activeImageIndex] ?? galleryImages[0] ?? null
  const packageImageStyle = activeImageUrl
    ? { backgroundImage: `url("${activeImageUrl}")` }
    : undefined

  return (
    <main className="min-h-screen bg-[#fbf6ec]">
      <motion.section
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_78%_45%,rgba(59,203,181,0.14),transparent_36%),radial-gradient(ellipse_at_10%_0%,rgba(255,107,87,0.18),transparent_40%),linear-gradient(125deg,#101827_0%,#142535_55%,#101827_100%)] pt-28 pb-14 text-white sm:pt-32 sm:pb-16"
      >
        <motion.div
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: [0, 28, 0], y: [0, -18, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 right-[8%] -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.22),transparent_68%)] blur-2xl"
        />
        <motion.div
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: [0, -24, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-32 left-[4%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.16),transparent_68%)] blur-3xl"
        />

        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <motion.div variants={reveal}>
            <Link
              href="/packages"
              className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/75 backdrop-blur-md transition hover:border-[var(--feastora-accent)]/50 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft
                className="size-4 transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
              All catering packages
            </Link>
          </motion.div>

          <motion.div
            variants={reveal}
            className="mt-8 flex flex-wrap items-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-bright)] uppercase backdrop-blur-md">
              <span className="size-1.5 rounded-full bg-[var(--feastora-accent)] shadow-[0_0_10px_var(--feastora-accent)]" />
              {cateringPackage?.category ?? "Package details"}
            </span>
            {isSaved && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--feastora-accent)]/40 bg-[var(--feastora-accent)]/15 px-3 py-1.5 text-[10px] font-semibold text-[var(--feastora-accent-bright)]">
                <Heart className="size-3 fill-current" aria-hidden="true" />
                Saved
              </span>
            )}
          </motion.div>

          <motion.h1
            variants={reveal}
            className="mt-4 max-w-4xl font-serif text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
          >
            {cateringPackage?.name ??
              (error ? "Package unavailable" : "Loading your menu")}
          </motion.h1>

          {cateringPackage && (
            <motion.p
              variants={reveal}
              className="mt-4 max-w-2xl text-sm leading-7 text-white/65 sm:text-base"
            >
              {cateringPackage.description}
            </motion.p>
          )}
        </div>
      </motion.section>

      {cateringPackage ? (
        <div className="mx-auto w-full max-w-[1640px] px-5 py-10 sm:px-8 sm:py-14 lg:px-14 lg:py-16">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] lg:gap-12">
            <div className="space-y-3">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
              role="img"
              aria-label={`${cateringPackage.name} package`}
              className="group relative isolate min-h-[320px] overflow-hidden rounded-[30px] border border-white/70 bg-[radial-gradient(circle_at_20%_20%,rgba(255,107,87,0.6),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(59,203,181,0.4),transparent_35%),linear-gradient(135deg,#17263a,#101827)] shadow-[0_28px_70px_rgba(16,24,39,0.18)] sm:min-h-[460px]"
            >
              <motion.div
                aria-hidden="true"
                style={packageImageStyle}
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute inset-0 bg-cover bg-center transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] group-hover:saturate-110 motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,24,39,0.18)_0%,rgba(16,24,39,0.06)_35%,rgba(16,24,39,0.88)_100%)] transition-opacity duration-500 group-hover:opacity-80"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,107,87,0.35),transparent_55%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-y-10 -left-1/2 w-1/2 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)] -translate-x-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[320%] motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[var(--feastora-accent)] via-[#ffb09f] to-[var(--feastora-mint)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
              />

              {!cateringPackage.imageUrl && (
                <UtensilsCrossed
                  className="absolute top-1/2 left-1/2 size-24 -translate-x-1/2 -translate-y-1/2 text-white/15 transition-transform duration-700 group-hover:rotate-6 group-hover:scale-110"
                  aria-hidden="true"
                />
              )}

              <span className="absolute top-5 left-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-xs font-semibold text-white shadow-sm backdrop-blur-md transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-white/22">
                <span className="size-1.5 rounded-full bg-[var(--feastora-accent)] shadow-[0_0_8px_var(--feastora-accent)]" />
                {cateringPackage.category}
              </span>

              <motion.button
                type="button"
                onClick={handleSave}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.82 }}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                aria-pressed={isSaved}
                aria-label={
                  isSaved
                    ? `Remove ${cateringPackage.name} from saved packages`
                    : `Save ${cateringPackage.name}`
                }
                className={cn(
                  "absolute top-5 right-5 z-30 flex size-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300",
                  isSaved
                    ? "border-[var(--feastora-accent)] bg-[var(--feastora-accent)] text-[var(--feastora-night)] shadow-[0_8px_24px_rgba(255,107,87,0.5)]"
                    : "border-white/30 bg-black/25 text-white hover:bg-white hover:text-[var(--feastora-accent-deep)]"
                )}
              >
                <motion.span
                  animate={
                    isSaved && !prefersReducedMotion
                      ? { scale: [1, 1.4, 1], rotate: [0, -12, 12, 0] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.42, ease: "easeOut" }}
                >
                  <Heart
                    className={cn(
                      "size-5",
                      isSaved && "fill-current"
                    )}
                    aria-hidden="true"
                  />
                </motion.span>
              </motion.button>

              <div className="absolute right-6 bottom-6 left-6 z-20 flex items-end justify-between gap-4">
                <div>
                  <p className="font-serif text-2xl font-semibold text-white drop-shadow-sm transition-transform duration-500 group-hover:-translate-y-1 sm:text-3xl">
                    Made for good gatherings
                  </p>
                  <span
                    aria-hidden="true"
                    className="mt-2 block h-0.5 w-0 rounded-full bg-[var(--feastora-accent)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-16"
                  />
                </div>
                <span className="shrink-0 rounded-full border border-white/30 bg-[var(--feastora-accent)]/95 px-4 py-2 text-sm font-bold text-[var(--feastora-night)] shadow-[0_10px_26px_rgba(255,107,87,0.35)] transition-transform duration-500 group-hover:-translate-y-1">
                  ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
                </span>
              </div>
            </motion.div>

            {galleryImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View image ${idx + 1} of ${cateringPackage.name}`}
                    aria-pressed={activeImageIndex === idx}
                    className={cn(
                      "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition",
                      activeImageIndex === idx
                        ? "border-[var(--feastora-accent)] shadow-md"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt=""
                      className="size-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            </div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="pt-1"
            >
              <motion.p
                variants={reveal}
                className="text-[11px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase"
              >
                A menu to bring everyone together
              </motion.p>
              <motion.h2
                variants={reveal}
                className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-4xl"
              >
                Everything you need to host with ease.
              </motion.h2>

              <motion.div
                variants={reveal}
                className="mt-7 grid gap-3 sm:grid-cols-2"
              >
                {[
                  {
                    icon: CircleDollarSign,
                    label: "Price per person",
                    value: `৳${cateringPackage.pricePerPerson.toLocaleString("en-BD")}`,
                    iconClass:
                      "bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]",
                  },
                  {
                    icon: UsersRound,
                    label: "Minimum guests",
                    value: `${cateringPackage.minimumGuests}+`,
                    iconClass:
                      "bg-[var(--feastora-mint-tint)] text-[#1f8e7d]",
                  },
                  {
                    icon: UtensilsCrossed,
                    label: "Included dishes",
                    value: `${cateringPackage.menuItems.length}`,
                    iconClass: "bg-[#eef2fb] text-[#4b6bb5]",
                  },
                ].map(({ icon: Icon, label, value, iconClass }, index) => (
                  <motion.div
                    key={label}
                    whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className={cn(
                      "group/stat rounded-2xl border border-[#eee5d7] bg-white p-4 shadow-[0_8px_24px_rgba(27,39,30,0.04)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--feastora-accent)]/40 hover:shadow-[0_16px_36px_rgba(27,39,30,0.1)]",
                      index === 2 && "sm:col-span-2"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex size-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover/stat:scale-110",
                          iconClass
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-bold tracking-[0.12em] text-[var(--feastora-muted)] uppercase">
                        {label}
                      </span>
                    </div>
                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
                      {value}
                    </p>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div variants={reveal} className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href={`/packages/${encodeURIComponent(cateringPackage.id)}/book`}
                  className="group/cta relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full bg-[var(--feastora-night)] px-7 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(16,24,39,0.18)] transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(255,107,87,0.35)] focus-visible:ring-2 focus-visible:ring-[var(--feastora-accent)] focus-visible:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-accent-bright)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0"
                  />
                  <span className="relative z-10 flex items-center gap-2 transition-colors duration-300 group-hover/cta:text-[var(--feastora-night)]">
                    Book this package
                    <ArrowRight
                      className="size-4 transition-transform duration-300 group-hover/cta:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
                <span className="inline-flex items-center gap-2 text-xs text-[var(--feastora-muted)]">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  Updated{" "}
                  {new Date(cateringPackage.updatedAt).toLocaleDateString(
                    "en-BD",
                    { year: "numeric", month: "short", day: "numeric" }
                  )}
                </span>
              </motion.div>

              {cateringPackage.manager && (
                <motion.div
                  variants={reveal}
                  className="mt-7 rounded-2xl border border-[#eee5d7] bg-white p-5 shadow-[0_8px_24px_rgba(27,39,30,0.04)]"
                >
                  <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#0f6457] uppercase">
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    Verified catering partner
                  </p>
                  <div className="mt-3.5 flex items-start gap-3.5">
                    <ProfileAvatar
                      imageUrl={cateringPackage.manager.image}
                      initial={
                        cateringPackage.manager.name.trim().charAt(0).toUpperCase() ||
                        "C"
                      }
                      className="size-12 shrink-0 text-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-lg font-semibold text-[var(--feastora-ink)]">
                        {cateringPackage.manager.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--feastora-muted)]">
                        {cateringPackage.manager.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5" aria-hidden="true" />
                            {cateringPackage.manager.location}
                          </span>
                        )}
                        {cateringPackage.manager.phoneNumber && (
                          <a
                            href={`tel:${cateringPackage.manager.phoneNumber}`}
                            className="inline-flex items-center gap-1 font-medium text-[var(--feastora-accent-deep)] hover:underline"
                          >
                            <Phone className="size-3.5" aria-hidden="true" />
                            {cateringPackage.manager.phoneNumber}
                          </a>
                        )}
                      </div>
                      {cateringPackage.manager.bio && (
                        <p className="mt-2 text-xs leading-5 text-[var(--feastora-muted)]">
                          {cateringPackage.manager.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>

          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="mt-14 border-t border-[#e9e1d5] pt-10 sm:mt-16 sm:pt-12"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <motion.p
                  variants={reveal}
                  className="text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase"
                >
                  What’s on the menu
                </motion.p>
                <motion.h2
                  variants={reveal}
                  className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-4xl"
                >
                  Included dishes
                </motion.h2>
                <span
                  aria-hidden="true"
                  className="mt-3 block h-0.5 w-14 rounded-full bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-mint)]"
                />
              </div>
              <motion.p
                variants={reveal}
                className="text-sm text-[var(--feastora-muted)]"
              >
                {cateringPackage.menuItems.length} thoughtfully selected{" "}
                {cateringPackage.menuItems.length === 1 ? "item" : "items"}
              </motion.p>
            </div>

            {cateringPackage.menuItems.length ? (
              <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {cateringPackage.menuItems.map((item, index) => {
                  const dishImage = getSafeProfileImageUrl(item.imageUrl)
                  return (
                  <motion.article
                    key={`${item.name}-${index}`}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.45,
                      delay: prefersReducedMotion ? 0 : Math.min(index * 0.05, 0.3),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                    className="group/dish relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#eee5d7] bg-white shadow-[0_8px_24px_rgba(27,39,30,0.04)] transition-[box-shadow,border-color] duration-300 hover:border-[var(--feastora-accent)]/40 hover:shadow-[0_18px_40px_rgba(27,39,30,0.1)]"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-mint)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dish:scale-x-100"
                    />
                    {dishImage && (
                      <div className="h-36 w-full overflow-hidden bg-[var(--feastora-paper-soft)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={dishImage}
                          alt={item.name}
                          className="size-full object-cover transition-transform duration-500 group-hover/dish:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-[#fff2ef] px-3 py-1 text-[10px] font-semibold text-[var(--feastora-accent-deep)]">
                          {item.category}
                        </span>
                        <span className="text-xs font-semibold text-[var(--feastora-muted)] tabular-nums">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="mt-4 font-serif text-xl font-semibold text-[var(--feastora-ink)] transition-colors duration-300 group-hover/dish:text-[var(--feastora-accent-deep)]">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                        {item.description}
                      </p>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="absolute right-4 bottom-4 size-4 text-[var(--feastora-accent)] opacity-0 transition-all duration-300 group-hover/dish:translate-x-0.5 group-hover/dish:-translate-y-0.5 group-hover/dish:opacity-100"
                      />
                    </div>
                  </motion.article>
                  )
                })}
              </div>
            ) : (
              <p className="mt-7 rounded-2xl border border-dashed border-[#d9d1c4] bg-white/70 p-6 text-sm text-[var(--feastora-muted)]">
                Menu details will be added soon.
              </p>
            )}
          </motion.section>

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
            <div
              aria-hidden="true"
              className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]"
            >
              <UtensilsCrossed className="size-5" aria-hidden="true" />
            </div>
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
