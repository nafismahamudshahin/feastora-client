"use client"

import type { MouseEvent } from "react"
import Link from "next/link"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion"
import {
  ArrowUpRight,
  CircleDollarSign,
  Heart,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react"

import { usePackageSave } from "@/components/shared/use-package-save"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { cn } from "@/lib/shared/utils"

export function CateringPackageCard({
  cateringPackage,
  variant = "standard",
}: {
  cateringPackage: PublicCateringPackage
  variant?: "standard" | "compact"
}) {
  const isCompact = variant === "compact"
  const prefersReducedMotion = useReducedMotion()
  const { isSaved, toggleSave } = usePackageSave(
    cateringPackage.id,
    cateringPackage.name
  )
  const detailsHref = `/packages/${encodeURIComponent(cateringPackage.id)}`
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const smoothTiltX = useSpring(tiltX, { stiffness: 320, damping: 26 })
  const smoothTiltY = useSpring(tiltY, { stiffness: 320, damping: 26 })

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (prefersReducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    event.currentTarget.style.setProperty("--mx", `${x * 100}%`)
    event.currentTarget.style.setProperty("--my", `${y * 100}%`)
    tiltX.set((0.5 - y) * 6)
    tiltY.set((x - 0.5) * 6)
  }

  function handleMouseLeave() {
    tiltX.set(0)
    tiltY.set(0)
  }

  function handleSave(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    toggleSave()
  }

  return (
    <motion.article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.015 }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX: smoothTiltX,
              rotateY: smoothTiltY,
              transformPerspective: 1200,
            }
      }
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden border border-[var(--feastora-border)] bg-white",
        "shadow-[0_10px_34px_rgba(16,24,39,0.06)] transition-[box-shadow,border-color] duration-500",
        "hover:border-[var(--feastora-accent)]/45 hover:shadow-[0_32px_70px_rgba(16,24,39,0.16),0_0_0_1px_rgba(255,107,87,0.18)] motion-reduce:transition-none",
        isCompact ? "rounded-[24px]" : "rounded-[28px]"
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx, 50%) var(--my, 30%), rgba(255,107,87,0.16), transparent 65%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 -translate-x-full bg-[linear-gradient(115deg,transparent_28%,rgba(255,255,255,0.28)_50%,transparent_72%)] transition-transform duration-500 ease-out group-hover:translate-x-full motion-reduce:transition-none"
      />

      <div
        className={cn(
          "relative isolate overflow-hidden bg-[var(--feastora-night)]",
          isCompact ? "h-40" : "h-56 sm:h-64"
        )}
      >
        <div
          aria-hidden="true"
          style={
            cateringPackage.imageUrl
              ? { backgroundImage: `url("${cateringPackage.imageUrl}")` }
              : undefined
          }
          className={cn(
            "absolute inset-0 bg-cover bg-center transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "group-hover:scale-[1.07] group-hover:saturate-110 motion-reduce:transform-none motion-reduce:transition-none",
            !cateringPackage.imageUrl &&
              "bg-[radial-gradient(circle_at_20%_20%,rgba(255,107,87,0.55),transparent_38%),radial-gradient(circle_at_80%_10%,rgba(59,203,181,0.38),transparent_40%),linear-gradient(135deg,#17263a,#101827)]"
          )}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,24,39,0.26)_0%,rgba(16,24,39,0.04)_32%,rgba(16,24,39,0.9)_100%)] transition-opacity duration-500 group-hover:opacity-80"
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
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/0 transition-[box-shadow] duration-500 group-hover:ring-white/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[var(--feastora-accent)] via-[#ffb09f] to-[var(--feastora-mint)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
        />

        {!cateringPackage.imageUrl && (
          <UtensilsCrossed
            aria-hidden="true"
            className={cn(
              "absolute text-white/10 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-6",
              isCompact ? "right-4 bottom-2 size-16" : "right-6 bottom-5 size-24"
            )}
          />
        )}

        <Link
          href={detailsHref}
          aria-label={`View ${cateringPackage.name} package details`}
          className="absolute inset-0 z-10 rounded-t-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--feastora-accent)]"
        />

        <div
          className={cn(
            "absolute top-3.5 left-3.5 z-20",
            !isCompact && "sm:top-4 sm:left-4"
          )}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white shadow-sm backdrop-blur-md transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-white/45 group-hover:bg-white/22">
            <span className="size-1.5 rounded-full bg-[var(--feastora-accent)] shadow-[0_0_8px_var(--feastora-accent)] transition-transform duration-500 group-hover:scale-125 group-hover:shadow-[0_0_14px_var(--feastora-accent)]" />
            {cateringPackage.category}
          </span>
        </div>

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
            "absolute top-3.5 right-3.5 z-30 flex size-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300 sm:size-10",
            !isCompact && "sm:top-4 sm:right-4",
            isSaved
              ? "border-[var(--feastora-accent)] bg-[var(--feastora-accent)] text-[var(--feastora-night)] shadow-[0_6px_22px_rgba(255,107,87,0.55)]"
              : "border-white/30 bg-black/25 text-white hover:border-white/60 hover:bg-white hover:text-[var(--feastora-accent-deep)]"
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
              className={cn("size-4 sm:size-[18px]", isSaved && "fill-current")}
              aria-hidden="true"
            />
          </motion.span>
        </motion.button>

        {!isCompact ? (
          <div className="absolute right-4 bottom-4 left-4 z-20 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h3 className="line-clamp-2 font-serif text-2xl leading-tight font-semibold tracking-tight text-white drop-shadow-sm transition-all duration-500 group-hover:-translate-y-1 group-hover:tracking-[-0.03em] sm:text-[27px]">
                {cateringPackage.name}
              </h3>
              <span
                aria-hidden="true"
                className="mt-2 block h-0.5 w-0 rounded-full bg-[var(--feastora-accent)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-12"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="rounded-full border border-white/30 bg-[var(--feastora-accent)]/95 px-3 py-1.5 text-[11px] font-bold text-[var(--feastora-night)] shadow-[0_8px_20px_rgba(255,107,87,0.32)] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_rgba(255,107,87,0.55)]">
                ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
              </span>
              <span className="flex w-0 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-9 group-hover:opacity-100 group-hover:scale-105">
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </span>
            </div>
          </div>
        ) : (
          <div className="absolute right-3.5 bottom-3.5 left-3.5 z-20 flex items-end justify-between gap-2">
            <span className="rounded-full border border-white/25 bg-[var(--feastora-accent)]/95 px-2.5 py-1 text-[10px] font-bold text-[var(--feastora-night)] shadow-md transition-transform duration-500 group-hover:-translate-y-0.5">
              ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
            </span>
            <span className="flex size-8 translate-y-2 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        )}
      </div>

      <div
        className={cn(
          "relative flex flex-1 flex-col",
          isCompact ? "p-4" : "p-5 sm:p-6"
        )}
      >
        {isCompact && (
          <Link
            href={detailsHref}
            className="line-clamp-1 font-serif text-lg leading-tight font-semibold text-[var(--feastora-ink)] transition-colors duration-300 group-hover:text-[var(--feastora-accent-deep)]"
          >
            {cateringPackage.name}
          </Link>
        )}

        <p
          className={cn(
            "text-sm leading-6 text-[var(--feastora-muted)]",
            isCompact
              ? "mt-2 line-clamp-2 min-h-10 text-xs leading-5"
              : "line-clamp-3 min-h-[4.5rem]"
          )}
        >
          {cateringPackage.description}
        </p>

        <div className={cn("relative", isCompact ? "mt-3" : "mt-5")}>
          <div className="h-px w-full bg-[var(--feastora-border)]" />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 h-px w-0 bg-gradient-to-r from-[var(--feastora-accent)] via-[#ffb09f] to-[var(--feastora-mint)] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full"
          />
        </div>

        <div
          className={cn(
            "grid gap-2",
            isCompact ? "mt-3 grid-cols-2" : "mt-4 grid-cols-3"
          )}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-[var(--feastora-paper)] px-2.5 py-2 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:shadow-[0_6px_16px_rgba(16,24,39,0.06)]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)] transition-transform duration-300 group-hover:scale-110">
              <CircleDollarSign className="size-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-[var(--feastora-ink)]">
                ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
              </span>
              <span className="block text-[10px] text-[var(--feastora-muted)]">
                per person
              </span>
            </span>
          </div>

          <div
            className="flex items-center gap-2 rounded-2xl bg-[var(--feastora-paper)] px-2.5 py-2 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:shadow-[0_6px_16px_rgba(16,24,39,0.06)]"
            style={{ transitionDelay: "60ms" }}
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-mint-tint)] text-[#1f8e7d] transition-transform duration-300 group-hover:scale-110">
              <UsersRound className="size-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-[var(--feastora-ink)]">
                {cateringPackage.minimumGuests}+
              </span>
              <span className="block text-[10px] text-[var(--feastora-muted)]">
                guests
              </span>
            </span>
          </div>

          {!isCompact && (
            <div
              className="flex items-center gap-2 rounded-2xl bg-[var(--feastora-paper)] px-2.5 py-2 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-white group-hover:shadow-[0_6px_16px_rgba(16,24,39,0.06)]"
              style={{ transitionDelay: "120ms" }}
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-[#eef2fb] text-[#4b6bb5] transition-transform duration-300 group-hover:scale-110">
                <UtensilsCrossed className="size-3.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-[var(--feastora-ink)]">
                  {cateringPackage.menuItems.length}
                </span>
                <span className="block text-[10px] text-[var(--feastora-muted)]">
                  menu items
                </span>
              </span>
            </div>
          )}
        </div>

        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-3",
            isCompact ? "pt-3" : "pt-5"
          )}
        >
          {isCompact && (
            <span className="text-[11px] text-[var(--feastora-muted)]">
              {cateringPackage.menuItems.length} menu items
            </span>
          )}
          <Link
            href={detailsHref}
            aria-label={`View ${cateringPackage.name} package details`}
            className={cn(
              "group/cta relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-[var(--feastora-night)] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(16,24,39,0.16)] transition-shadow duration-300 hover:shadow-[0_10px_24px_rgba(255,107,87,0.35)]",
              isCompact && "ml-auto"
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-accent-bright)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0"
            />
            <span className="relative z-10 flex items-center gap-1.5 transition-colors duration-300 group-hover/cta:text-[var(--feastora-night)]">
              View details
              <ArrowUpRight
                className="size-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
