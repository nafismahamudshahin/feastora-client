import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  UtensilsCrossed,
  UsersRound,
} from "lucide-react"

import type { PublicCateringPackage } from "@/lib/public/package-types"

export function CateringPackageCard({
  cateringPackage,
  variant = "standard",
}: {
  cateringPackage: PublicCateringPackage
  variant?: "standard" | "compact"
}) {
  const isCompact = variant === "compact"
  const imageStyle = cateringPackage.imageUrl
    ? {
        backgroundImage: `linear-gradient(180deg,rgba(16,24,39,0.06),rgba(16,24,39,0.58)),url("${cateringPackage.imageUrl}")`,
      }
    : undefined

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden ${
        isCompact ? "rounded-[22px]" : "rounded-[26px]"
      } border border-[var(--feastora-border)] bg-white shadow-[0_12px_36px_rgba(16,24,39,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_54px_rgba(16,24,39,0.14)] motion-reduce:transform-none motion-reduce:transition-none`}
    >
      <div
        aria-hidden="true"
        style={imageStyle}
        className={`relative flex items-end overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(255,107,87,0.6),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(59,203,181,0.4),transparent_35%),linear-gradient(135deg,#17263a,#101827)] bg-cover bg-center ${
          isCompact ? "h-32 p-3.5" : "h-52 p-5"
        }`}
      >
        {!cateringPackage.imageUrl && (
          <UtensilsCrossed
            className={`absolute text-white/15 ${
              isCompact
                ? "right-5 bottom-3 size-14"
                : "right-6 bottom-5 size-20"
            }`}
          />
        )}
        <div
          className={`absolute right-3.5 left-3.5 flex items-start justify-between gap-2 ${
            isCompact ? "top-3.5" : "top-4 right-4 left-4"
          }`}
        >
          <span className="rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md">
            {cateringPackage.category}
          </span>
          {cateringPackage.isTemporaryDemo && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/20 px-2.5 py-1.5 text-[9px] font-semibold text-white/90 backdrop-blur-md">
              <BadgeCheck className="size-3" aria-hidden="true" />
              Sample
            </span>
          )}
        </div>
        {!isCompact && (
          <p className="relative line-clamp-2 font-serif text-2xl leading-tight font-semibold text-white drop-shadow sm:text-[27px]">
            {cateringPackage.name}
          </p>
        )}
      </div>

      <div
        className={`flex flex-1 flex-col ${isCompact ? "p-4" : "p-5 sm:p-6"}`}
      >
        {isCompact && (
          <Link
            href={`/packages/${encodeURIComponent(cateringPackage.id)}`}
            className="line-clamp-1 font-serif text-lg leading-tight font-semibold text-[var(--feastora-ink)] transition-colors hover:text-[var(--feastora-accent-deep)]"
          >
            {cateringPackage.name}
          </Link>
        )}
        <p
          className={`text-sm leading-6 text-[var(--feastora-muted)] ${
            isCompact
              ? "mt-2 line-clamp-2 min-h-12 text-xs leading-5"
              : "line-clamp-3 min-h-[4.5rem]"
          }`}
        >
          {cateringPackage.description}
        </p>
        <div
          className={`grid grid-cols-2 gap-3 border-t border-[var(--feastora-border)] ${
            isCompact ? "mt-3 pt-3" : "mt-5 pt-4"
          }`}
        >
          <div className="flex items-start gap-2">
            <CircleDollarSign
              className="mt-0.5 size-4 shrink-0 text-[var(--feastora-accent-deep)]"
              aria-hidden="true"
            />
            <span>
              <span className="block text-xs font-semibold text-[var(--feastora-ink)]">
                ৳{cateringPackage.pricePerPerson.toLocaleString("en-BD")}
              </span>
              <span className="text-[10px] text-[var(--feastora-muted)]">
                per person
              </span>
            </span>
          </div>
          <div className="flex items-start gap-2">
            <UsersRound
              className="mt-0.5 size-4 shrink-0 text-[var(--feastora-accent-deep)]"
              aria-hidden="true"
            />
            <span>
              <span className="block text-xs font-semibold text-[var(--feastora-ink)]">
                {cateringPackage.minimumGuests}+
              </span>
              <span className="text-[10px] text-[var(--feastora-muted)]">
                minimum guests
              </span>
            </span>
          </div>
        </div>
        <div
          className={`flex items-center justify-between gap-3 ${
            isCompact ? "mt-3" : "mt-4"
          }`}
        >
          <span className="text-[11px] text-[var(--feastora-muted)]">
            {cateringPackage.menuItems.length} menu items
          </span>
          <Link
            href={`/packages/${encodeURIComponent(cateringPackage.id)}`}
            aria-label={`View ${cateringPackage.name} package details`}
            className="group/link inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-ink)] transition-colors hover:text-[var(--feastora-accent-deep)]"
          >
            View details
            <ArrowRight
              className="size-3.5 transition-transform group-hover/link:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  )
}
