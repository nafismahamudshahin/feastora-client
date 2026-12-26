"use client"

import { useState, type FormEvent } from "react"
import { AlertCircle, LoaderCircle, UserCheck, UserPlus } from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  authorizeExistingManager,
  createManagerAccount,
} from "@/lib/admin/managers-api"
import { cn } from "@/lib/shared/utils"

type AddMode = "authorize" | "create"

const inputClass =
  "h-10 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3.5 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/15"

export function AddManagerDialog({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}) {
  const [mode, setMode] = useState<AddMode>("authorize")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [password, setPassword] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [location, setLocation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function resetForm() {
    setEmail("")
    setName("")
    setBusinessName("")
    setPassword("")
    setPhoneNumber("")
    setLocation("")
    setError(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      if (mode === "authorize") {
        const manager = await authorizeExistingManager(email.trim())
        toast.success(`${manager.name} is now an authorized catering manager.`)
      } else {
        const manager = await createManagerAccount({
          name: name.trim(),
          email: email.trim(),
          password,
          ...(businessName.trim() ? { businessName: businessName.trim() } : {}),
          ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
          ...(location.trim() ? { location: location.trim() } : {}),
        })
        toast.success(`Manager account created for ${manager.name}.`)
      }
      resetForm()
      onOpenChange(false)
      onSuccess()
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not complete request"
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) {
          onOpenChange(nextOpen)
          if (!nextOpen) setError(null)
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
              <UserPlus className="size-5" aria-hidden="true" />
            </span>
            <div>
              <DialogTitle className="font-serif text-xl font-semibold">
                Add or authorize manager
              </DialogTitle>
              <DialogDescription className="text-xs">
                Promote an existing account or create a brand new catering
                manager login.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("authorize")
              setError(null)
            }}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition",
              mode === "authorize"
                ? "bg-[var(--feastora-night)] text-white"
                : "text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
            )}
          >
            <UserCheck className="size-3.5" aria-hidden="true" />
            Authorize existing
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("create")
              setError(null)
            }}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition",
              mode === "create"
                ? "bg-[var(--feastora-night)] text-white"
                : "text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
            )}
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "create" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                  Full name <span className="text-[#dc2626]">*</span>
                </span>
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Manager full name"
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                  Business name
                </span>
                <input
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Royal Dawat Catering"
                  className={inputClass}
                />
              </label>
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
              Email address <span className="text-[#dc2626]">*</span>
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="manager@example.com"
              className={inputClass}
            />
          </label>

          {mode === "create" && (
            <>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                  Initial password <span className="text-[#dc2626]">*</span>
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                    Phone number
                  </span>
                  <input
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="+880..."
                    className={inputClass}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold text-[var(--feastora-ink-soft)]">
                    City / location
                  </span>
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Dhaka"
                    className={inputClass}
                  />
                </label>
              </div>
            </>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs font-medium text-[#b91c1c]"
            >
              <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          <DialogFooter className="pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] disabled:opacity-60"
            >
              {isSubmitting && (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              {mode === "authorize" ? "Authorize manager" : "Create manager"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
