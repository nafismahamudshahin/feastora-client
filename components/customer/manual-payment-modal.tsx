"use client"

import { useState } from "react"
import {
  AlertCircle,
  Banknote,
  Building2,
  LoaderCircle,
  Send,
  ShieldCheck,
  Smartphone,
} from "lucide-react"

import { formatBdt } from "@/components/admin/overview/format"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type {
  CateringBooking,
  ManualPaymentChannel,
  ManualPaymentDetails,
} from "@/lib/shared/booking-types"
import { cn } from "@/lib/shared/utils"

const CHANNELS: {
  value: ManualPaymentChannel
  label: string
  hint: string
  dot: string
  icon: typeof Smartphone
}[] = [
  {
    value: "bkash",
    label: "bKash",
    hint: "Mobile wallet",
    dot: "bg-[#e2136e]",
    icon: Smartphone,
  },
  {
    value: "nagad",
    label: "Nagad",
    hint: "Mobile wallet",
    dot: "bg-[#f26522]",
    icon: Smartphone,
  },
  {
    value: "rocket",
    label: "Rocket",
    hint: "DBBL wallet",
    dot: "bg-[#8c3494]",
    icon: Smartphone,
  },
  {
    value: "bank",
    label: "Bank transfer",
    hint: "BEFTN / NPSB",
    dot: "bg-[#2f52a3]",
    icon: Building2,
  },
  {
    value: "cash",
    label: "Cash in hand",
    hint: "Direct to team",
    dot: "bg-[#0f6457]",
    icon: Banknote,
  },
]

export const MANUAL_CHANNEL_LABELS: Record<ManualPaymentChannel, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  bank: "Bank transfer",
  cash: "Cash in hand",
}

function ManualPaymentFormBody({
  booking,
  onClose,
  onSubmit,
}: {
  booking: CateringBooking
  onClose: () => void
  onSubmit: (details: ManualPaymentDetails) => Promise<void>
}) {
  const [channel, setChannel] = useState<ManualPaymentChannel>("bkash")
  const [senderName, setSenderName] = useState(booking.customer.name ?? "")
  const [senderNumber, setSenderNumber] = useState(
    booking.customer.phoneNumber ?? ""
  )
  const [transactionId, setTransactionId] = useState("")
  const [paidDate, setPaidDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const requiresReference = channel !== "cash"
  const amountBdt = Math.round(booking.totalAmountInPaisa / 100)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    const trimmedName = senderName.trim()
    const trimmedNumber = senderNumber.trim()
    const trimmedTrx = transactionId.trim()
    const trimmedNote = note.trim()

    if (!trimmedName) {
      setError("Please enter the sender's name.")
      return
    }
    if (requiresReference && !trimmedNumber) {
      setError(
        channel === "bank"
          ? "Please enter your bank account number."
          : "Please enter the mobile wallet number used for payment."
      )
      return
    }
    if (requiresReference && !trimmedTrx) {
      setError("Please enter the transaction ID (TrxID / reference).")
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        channel,
        senderName: trimmedName,
        ...(trimmedNumber ? { senderNumber: trimmedNumber } : {}),
        ...(trimmedTrx ? { transactionId: trimmedTrx } : {}),
        ...(paidDate ? { paidDate } : {}),
        ...(trimmedNote ? { note: trimmedNote } : {}),
      })
      onClose()
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not submit manual payment details."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
              Manual payment details
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-xs text-[var(--feastora-muted)]">
              Submit your payment information so the caterer can verify and mark
              it paid.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[linear-gradient(125deg,#17263a_0%,#101827_100%)] p-4 text-white shadow-sm">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold text-[var(--feastora-accent-bright)]">
            BOOKING #{booking.id.slice(-8).toUpperCase()}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold">
            {booking.package.name}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] text-white/60 uppercase">Amount due</p>
          <p className="font-serif text-xl font-semibold tabular-nums">
            {formatBdt(amountBdt)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
          Payment method used
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CHANNELS.map((item) => {
            const active = channel === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setChannel(item.value)
                  setError(null)
                }}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition",
                  active
                    ? "border-[var(--feastora-accent)] bg-[#fff5f2] ring-2 ring-[var(--feastora-accent)]/20"
                    : "border-[var(--feastora-border)] bg-white hover:border-[var(--feastora-muted)]/50"
                )}
              >
                <span className={cn("size-2.5 shrink-0 rounded-full", item.dot)} />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-[var(--feastora-ink)]">
                    {item.label}
                  </span>
                  <span className="block truncate text-[10px] text-[var(--feastora-muted)]">
                    {item.hint}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
            Sender name <span className="text-[#dc2626]">*</span>
          </span>
          <input
            type="text"
            required
            maxLength={100}
            value={senderName}
            onChange={(event) => setSenderName(event.target.value)}
            placeholder="Full name of payer"
            className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 text-xs text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
          />
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
            Payment date
          </span>
          <input
            type="date"
            value={paidDate}
            onChange={(event) => setPaidDate(event.target.value)}
            className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 text-xs text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
          />
        </label>
      </div>

      {requiresReference && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
              {channel === "bank" ? "Account number" : "Sender wallet number"}{" "}
              <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="text"
              required
              maxLength={60}
              value={senderNumber}
              onChange={(event) => setSenderNumber(event.target.value)}
              placeholder={
                channel === "bank" ? "e.g. 1234-5678-9012" : "e.g. 017XXXXXXXX"
              }
              className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 text-xs text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
              Transaction ID (TrxID) <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="text"
              required
              maxLength={100}
              value={transactionId}
              onChange={(event) => setTransactionId(event.target.value)}
              placeholder="e.g. 9A7B2C4D5E"
              className="h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 font-mono text-xs text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
            />
          </label>
        </div>
      )}

      <label className="block space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
            Note for caterer (optional)
          </span>
          <span className="text-[10px] text-[var(--feastora-muted)] tabular-nums">
            {note.length}/400
          </span>
        </div>
        <textarea
          rows={2}
          maxLength={400}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={
            channel === "cash"
              ? "Mention who received the cash and when..."
              : "Any extra reference or bank branch name..."
          }
          className="w-full resize-none rounded-xl border border-[var(--feastora-border)] bg-white px-3 py-2 text-xs leading-5 text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"
        />
      </label>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-medium text-[#b91c1c]"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <DialogFooter>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0f6457] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="size-3.5" aria-hidden="true" />
              Submit payment info
            </>
          )}
        </button>
      </DialogFooter>
    </form>
  )
}

export function ManualPaymentModal({
  booking,
  onOpenChange,
  onSubmit,
}: {
  booking: CateringBooking | null
  onOpenChange: (open: boolean) => void
  onSubmit: (
    bookingId: string,
    details: ManualPaymentDetails
  ) => Promise<void>
}) {
  return (
    <Dialog open={Boolean(booking)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
        {booking && (
          <ManualPaymentFormBody
            key={booking.id}
            booking={booking}
            onClose={() => onOpenChange(false)}
            onSubmit={(details) => onSubmit(booking.id, details)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
