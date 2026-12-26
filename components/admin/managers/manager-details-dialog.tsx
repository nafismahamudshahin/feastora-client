"use client"

import { useEffect, useState } from "react"
import {
  AlertCircle,
  Building2,
  CalendarDays,
  EyeOff,
  LoaderCircle,
  Mail,
  MapPin,
  Package,
  Phone,
} from "lucide-react"

import {
  BOOKING_STATUS_META,
  formatBdt,
  formatShortDate,
} from "@/components/admin/overview/format"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  fetchAdminManagerDetails,
  type AdminManagerDetailsResponse,
} from "@/lib/admin/managers-api"
import type { BookingStatusKey } from "@/lib/admin/overview-api"
import { cn } from "@/lib/shared/utils"

export function ManagerDetailsDialog({
  managerId,
  onOpenChange,
}: {
  managerId: string | null
  onOpenChange: (open: boolean) => void
}) {
  const [details, setDetails] = useState<AdminManagerDetailsResponse | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!managerId) return
    const controller = new AbortController()
    const id = managerId
    void Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      setIsLoading(true)
      setError(null)
      setDetails(null)
      fetchAdminManagerDetails(id, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setDetails(result)
        })
        .catch((requestError: unknown) => {
          if (!controller.signal.aborted) {
            setError(
              requestError instanceof Error
                ? requestError.message
                : "Could not load manager details"
            )
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false)
        })
    })
    return () => controller.abort()
  }, [managerId])

  return (
    <Dialog open={Boolean(managerId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-semibold">
            {details?.manager.businessName ||
              details?.manager.name ||
              "Manager details"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Profile information, listed packages, and recent bookings.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-xs text-[var(--feastora-muted)]">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading manager records...
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs text-[#b91c1c]">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : details ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start gap-4 rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/70 p-4">
              <ProfileAvatar
                imageUrl={details.manager.image}
                initial={details.manager.name.charAt(0).toUpperCase() || "M"}
                className="size-14 shrink-0 text-base"
              />
              <div className="min-w-0 flex-1 space-y-1 text-xs">
                <p className="text-sm font-bold text-[var(--feastora-ink)]">
                  {details.manager.name}
                </p>
                {details.manager.businessName && (
                  <p className="inline-flex items-center gap-1.5 text-[var(--feastora-ink-soft)]">
                    <Building2 className="size-3.5" aria-hidden="true" />
                    {details.manager.businessName}
                  </p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[var(--feastora-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {details.manager.email}
                  </span>
                  {details.manager.phoneNumber && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3.5" aria-hidden="true" />
                      {details.manager.phoneNumber}
                    </span>
                  )}
                  {(details.manager.businessAddress ||
                    details.manager.location) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {details.manager.businessAddress ||
                        details.manager.location}
                    </span>
                  )}
                </div>
                {details.manager.bio && (
                  <p className="pt-1 leading-5 text-[var(--feastora-muted)]">
                    {details.manager.bio}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
                <Package className="size-3.5" aria-hidden="true" />
                Packages ({details.packages.length})
              </h3>
              {details.packages.length ? (
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {details.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-xl border border-[var(--feastora-border)] bg-white p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-semibold text-[var(--feastora-ink)]">
                          {pkg.name}
                        </p>
                        {pkg.isHidden && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff0ed] px-2 py-0.5 text-[10px] font-bold text-[#b43e2d]">
                            <EyeOff className="size-2.5" aria-hidden="true" />
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-[var(--feastora-muted)]">
                        {pkg.category} · ৳{pkg.pricePerPerson}/person ·{" "}
                        {pkg.menuItemCount} dishes
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--feastora-muted)]">
                  No packages listed yet.
                </p>
              )}
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Recent bookings ({details.bookings.length})
              </h3>
              {details.bookings.length ? (
                <div className="mt-2.5 space-y-2">
                  {details.bookings.map((booking) => {
                    const meta =
                      BOOKING_STATUS_META[booking.status as BookingStatusKey] ??
                      BOOKING_STATUS_META.requested
                    return (
                      <div
                        key={booking.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--feastora-ink)]">
                            {booking.customerName} — {booking.packageName}
                          </p>
                          <p className="text-[11px] text-[var(--feastora-muted)]">
                            {formatShortDate(booking.eventDate)} ·{" "}
                            {booking.guestCount} guests
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold",
                              meta.pillClass
                            )}
                          >
                            {meta.label}
                          </span>
                          <span className="font-bold tabular-nums">
                            {formatBdt(booking.totalAmountBdt)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--feastora-muted)]">
                  No bookings for this manager yet.
                </p>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
