"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpRight,
  EyeOff,
  Flame,
  Pencil,
  Plus,
  UtensilsCrossed,
} from "lucide-react"

import { formatCompactBdt } from "@/components/admin/overview/format"
import type { ManagerTopPackage } from "@/lib/manager/overview-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

const BAR_GRADIENTS = [
  "from-[#17263a] to-[#304c6d]",
  "from-[#ff6b57] to-[#ff9885]",
  "from-[#22a691] to-[#3bcbb5]",
  "from-[#5b83d7] to-[#84a4e6]",
  "from-[#e0a14a] to-[#edc07c]",
]

export function ManagerTopPackages({
  packages,
}: {
  packages: ManagerTopPackage[]
}) {
  const prefersReducedMotion = useReducedMotion()
  const maxBookings = Math.max(...packages.map((item) => item.bookingCount), 1)

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="rounded-[22px] border border-[var(--feastora-border)] bg-white p-5 shadow-[0_10px_32px_rgba(16,24,39,0.04)] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--feastora-paper-soft)] text-[var(--feastora-ink)]">
            <Flame className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-serif text-lg font-semibold text-[var(--feastora-ink)] sm:text-xl">
              Your top packages
            </h2>
            <p className="text-xs text-[var(--feastora-muted)]">
              Performance ranked by booking volume and paid revenue.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/manager/packages/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--feastora-night)] px-4 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add package
          </Link>
          <Link
            href="/dashboard/manager/packages"
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)]/50 hover:text-[var(--feastora-ink)]"
          >
            Manage all
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {packages.length ? (
        <div className="mt-6 grid gap-3.5 md:grid-cols-2">
          {packages.map((pkg, index) => {
            const safeImage = getSafeProfileImageUrl(pkg.imageUrl)
            const width =
              pkg.bookingCount > 0
                ? Math.max(8, Math.round((pkg.bookingCount / maxBookings) * 100))
                : 4

            return (
              <div
                key={pkg.id}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--feastora-border)]/80 bg-[var(--feastora-paper)]/60 p-4 transition hover:border-[var(--feastora-border)] hover:bg-white hover:shadow-[0_10px_24px_rgba(16,24,39,0.05)]"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]">
                    {safeImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={safeImage}
                        alt={pkg.name}
                        className={cn(
                          "size-full object-cover",
                          pkg.isHidden && "opacity-65 grayscale-[40%]"
                        )}
                      />
                    ) : (
                      <UtensilsCrossed className="size-5" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                        {pkg.name}
                      </p>
                      {pkg.isHidden && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0ed] px-2 py-0.5 text-[10px] font-bold text-[#b43e2d]">
                          <EyeOff className="size-2.5" aria-hidden="true" />
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                      {pkg.category} · ৳
                      {pkg.pricePerPerson.toLocaleString("en-BD")}/guest
                    </p>
                  </div>

                  <Link
                    href={`/dashboard/manager/packages/${encodeURIComponent(pkg.id)}/edit`}
                    aria-label={`Edit ${pkg.name}`}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[var(--feastora-ink-soft)] tabular-nums">
                      {pkg.bookingCount}{" "}
                      {pkg.bookingCount === 1 ? "booking" : "bookings"}
                    </span>
                    <span className="font-bold text-[var(--feastora-ink)] tabular-nums">
                      {formatCompactBdt(pkg.revenueBdt)} paid
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--feastora-paper-soft)]">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${width}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.75,
                        delay: prefersReducedMotion ? 0 : index * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        BAR_GRADIENTS[index % BAR_GRADIENTS.length]
                      )}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-12 text-center">
          <UtensilsCrossed
            className="size-6 text-[var(--feastora-muted)]/60"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
            Publish your first catering package
          </p>
          <p className="mt-1 max-w-sm text-xs text-[var(--feastora-muted)]">
            Customers will discover your menu and send booking requests once you
            create a package.
          </p>
          <Link
            href="/dashboard/manager/packages/new"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--feastora-accent)] px-4 text-xs font-bold text-[var(--feastora-night)]"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Create package
          </Link>
        </div>
      )}
    </motion.section>
  )
}
