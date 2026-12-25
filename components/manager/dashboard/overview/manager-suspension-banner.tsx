"use client"

import { motion, useReducedMotion } from "framer-motion"
import { Ban, CalendarClock, EyeOff } from "lucide-react"

import type { ManagerSuspensionInfo } from "@/lib/manager/overview-api"
import { cn } from "@/lib/shared/utils"

function formatExpiry(iso: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function ManagerSuspensionBanner({
  suspension,
}: {
  suspension: ManagerSuspensionInfo
}) {
  const prefersReducedMotion = useReducedMotion()
  if (!suspension.active) return null

  const isLifetime = suspension.type === "lifetime"
  const expiryLabel = formatExpiry(suspension.until)

  return (
    <motion.div
      role="alert"
      initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
      className={cn(
        "relative overflow-hidden rounded-[22px] border p-5 shadow-[0_12px_30px_rgba(180,62,45,0.12)]",
        isLifetime
          ? "border-[#fecaca] bg-[linear-gradient(120deg,#fef2f2_0%,#fff5f5_100%)] text-[#991b1b]"
          : "border-[#f6c7be] bg-[linear-gradient(120deg,#fff5f2_0%,#fffaf8_100%)] text-[#9c3a2c]"
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm",
              isLifetime ? "bg-[#dc2626]" : "bg-[var(--feastora-accent)]"
            )}
          >
            {isLifetime ? (
              <Ban className="size-5" aria-hidden="true" />
            ) : (
              <CalendarClock className="size-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="font-serif text-lg font-semibold leading-snug">
              {isLifetime
                ? "Your manager account is permanently suspended"
                : `Your manager account is suspended${suspension.remainingDays ? ` (${suspension.remainingDays} ${suspension.remainingDays === 1 ? "day" : "days"} remaining)` : ""}`}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs opacity-90">
              <span className="inline-flex items-center gap-1 font-semibold">
                <EyeOff className="size-3.5" aria-hidden="true" />
                All your packages are currently hidden from the public site
              </span>
              {expiryLabel && <span>· Restores on {expiryLabel}</span>}
              {suspension.reason && <span>· Reason: {suspension.reason}</span>}
            </p>
          </div>
        </div>
        <span className="shrink-0 self-start rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold tracking-wide uppercase shadow-sm sm:self-center">
          Publishing paused
        </span>
      </div>
    </motion.div>
  )
}
