"use client"

import { useMemo, useState } from "react"
import {
  AlertTriangle,
  Ban,
  CalendarClock,
  EyeOff,
  LoaderCircle,
  ShieldAlert,
} from "lucide-react"

import { ProfileAvatar } from "@/components/shared/profile-avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type {
  AdminManagerRecord,
  ManagerSuspensionPayload,
} from "@/lib/admin/managers-api"
import { cn } from "@/lib/shared/utils"

const DAY_PRESETS = [3, 7, 14, 30, 90]

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "M"
  return parts[0][0].toUpperCase()
}

function SuspendManagerDialogBody({
  manager,
  onClose,
  onConfirm,
}: {
  manager: AdminManagerRecord
  onClose: () => void
  onConfirm: (payload: ManagerSuspensionPayload) => Promise<void>
}) {
  const isEditingExisting = manager.suspension.active
  const [type, setType] = useState<"temporary" | "lifetime">(
    manager.suspension.active && manager.suspension.type === "lifetime"
      ? "lifetime"
      : "temporary"
  )
  const [daysInput, setDaysInput] = useState<string>(
    manager.suspension.active && manager.suspension.remainingDays
      ? String(manager.suspension.remainingDays)
      : "7"
  )
  const [openedAt] = useState(() => Date.now())
  const [reason, setReason] = useState<string>(manager.suspension.reason ?? "")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parsedDays = useMemo(() => {
    if (!/^\d+$/.test(daysInput.trim())) return null
    const value = Number(daysInput.trim())
    if (!Number.isInteger(value) || value < 1 || value > 3650) return null
    return value
  }, [daysInput])

  const reopenDateLabel = useMemo(() => {
    if (type !== "temporary" || parsedDays === null) return null
    const target = new Date(openedAt + parsedDays * 24 * 60 * 60 * 1000)
    return target.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }, [openedAt, parsedDays, type])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (type === "temporary" && parsedDays === null) {
      setError("Enter a whole number of days between 1 and 3,650.")
      return
    }

    setIsSubmitting(true)
    try {
      const payload: ManagerSuspensionPayload =
        type === "lifetime"
          ? {
              action: "suspend",
              type: "lifetime",
              ...(reason.trim() ? { reason: reason.trim() } : {}),
            }
          : {
              action: "suspend",
              type: "temporary",
              days: parsedDays as number,
              ...(reason.trim() ? { reason: reason.trim() } : {}),
            }

      await onConfirm(payload)
      onClose()
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not suspend this manager."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0ed] text-[#b43e2d]">
            <ShieldAlert className="size-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
              {isEditingExisting ? "Update suspension" : "Suspend manager"}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-[var(--feastora-muted)]">
              Control marketplace access and package visibility.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--feastora-border)] bg-white p-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <ProfileAvatar
            imageUrl={manager.image}
            initial={getInitials(manager.name)}
            className="size-10 shrink-0 text-xs"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
              {manager.name}
            </p>
            <p className="truncate text-xs text-[var(--feastora-muted)]">
              {manager.email}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--feastora-paper-soft)] px-3 py-1 text-[11px] font-bold text-[var(--feastora-ink-soft)] tabular-nums">
          {manager.packageCount}{" "}
          {manager.packageCount === 1 ? "package" : "packages"}
        </span>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
          Suspension duration
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setType("temporary")
              setError(null)
            }}
            className={cn(
              "flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition",
              type === "temporary"
                ? "border-[var(--feastora-accent)] bg-[#fff5f2] ring-2 ring-[var(--feastora-accent)]/20"
                : "border-[var(--feastora-border)] bg-white hover:border-[var(--feastora-muted)]/50"
            )}
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-lg",
                type === "temporary"
                  ? "bg-[var(--feastora-accent)] text-[var(--feastora-night)]"
                  : "bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]"
              )}
            >
              <CalendarClock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                For specific days
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                Auto-restores after timer ends
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setType("lifetime")
              setError(null)
            }}
            className={cn(
              "flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition",
              type === "lifetime"
                ? "border-[#dc2626] bg-[#fef2f2] ring-2 ring-[#dc2626]/15"
                : "border-[var(--feastora-border)] bg-white hover:border-[var(--feastora-muted)]/50"
            )}
          >
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-lg",
                type === "lifetime"
                  ? "bg-[#dc2626] text-white"
                  : "bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]"
              )}
            >
              <Ban className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--feastora-ink)]">
                Lifetime suspension
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                Permanent until admin restores
              </p>
            </div>
          </button>
        </div>
      </div>

      {type === "temporary" && (
        <div className="space-y-3 rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
          <div className="flex flex-wrap gap-1.5">
            {DAY_PRESETS.map((preset) => {
              const active = parsedDays === preset
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setDaysInput(String(preset))
                    setError(null)
                  }}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition",
                    active
                      ? "bg-[var(--feastora-night)] text-white shadow-sm"
                      : "border border-[var(--feastora-border)] bg-[var(--feastora-paper)] text-[var(--feastora-ink-soft)] hover:border-[var(--feastora-accent)]"
                  )}
                >
                  {preset} days
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="suspension-days"
              className="text-xs font-semibold whitespace-nowrap text-[var(--feastora-ink-soft)]"
            >
              Custom days
            </label>
            <input
              id="suspension-days"
              type="number"
              min={1}
              max={3650}
              step={1}
              value={daysInput}
              onChange={(event) => {
                setDaysInput(event.target.value)
                setError(null)
              }}
              className="h-9 w-28 rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 text-sm font-semibold text-[var(--feastora-ink)] tabular-nums outline-none transition focus:border-[var(--feastora-accent)] focus:bg-white"
            />
            {reopenDateLabel && (
              <span className="text-[11px] font-medium text-[var(--feastora-muted)]">
                Restores{" "}
                <strong className="text-[var(--feastora-ink)]">
                  {reopenDateLabel}
                </strong>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="suspension-reason"
            className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase"
          >
            Reason (optional)
          </label>
          <span className="text-[10px] font-medium text-[var(--feastora-muted)] tabular-nums">
            {reason.length}/300
          </span>
        </div>
        <textarea
          id="suspension-reason"
          rows={2}
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Add an internal note explaining this suspension..."
          className="w-full resize-none rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 py-2.5 text-xs leading-5 text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)]"
        />
      </div>

      <div
        className={cn(
          "flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs leading-5",
          type === "lifetime"
            ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
            : "border-[#f3c9c2] bg-[#fff5f2] text-[#9c3a2c]"
        )}
      >
        <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          <strong>
            {manager.packageCount}{" "}
            {manager.packageCount === 1 ? "package" : "packages"}
          </strong>{" "}
          created by this manager will be hidden from the public catalog, AI
          assistant recommendations, saved lists, and new customer bookings
          while suspended.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-medium text-[#b91c1c]"
        >
          <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <DialogFooter>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)] transition hover:bg-[var(--feastora-paper)] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || (type === "temporary" && parsedDays === null)}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60",
            type === "lifetime"
              ? "bg-[#dc2626] hover:bg-[#b91c1c]"
              : "bg-[var(--feastora-night)] hover:bg-[var(--feastora-deep)]"
          )}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                className="size-3.5 animate-spin"
                aria-hidden="true"
              />
              Saving...
            </>
          ) : type === "lifetime" ? (
            <>
              <Ban className="size-3.5" aria-hidden="true" />
              Suspend for lifetime
            </>
          ) : (
            <>
              <CalendarClock className="size-3.5" aria-hidden="true" />
              Suspend for {parsedDays ?? "—"} {parsedDays === 1 ? "day" : "days"}
            </>
          )}
        </button>
      </DialogFooter>
    </form>
  )
}

export function SuspendManagerDialog({
  manager,
  onOpenChange,
  onConfirm,
}: {
  manager: AdminManagerRecord | null
  onOpenChange: (open: boolean) => void
  onConfirm: (
    managerId: string,
    payload: ManagerSuspensionPayload
  ) => Promise<void>
}) {
  return (
    <Dialog open={Boolean(manager)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg sm:max-w-[500px]">
        {manager && (
          <SuspendManagerDialogBody
            key={`${manager.id}-${manager.suspension.active}-${manager.suspension.type ?? "none"}-${manager.suspension.until ?? "none"}`}
            manager={manager}
            onClose={() => onOpenChange(false)}
            onConfirm={(payload) => onConfirm(manager.id, payload)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
