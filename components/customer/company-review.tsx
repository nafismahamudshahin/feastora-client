"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { motion, useReducedMotion } from "framer-motion"
import { MessageSquareQuote, Star, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ReviewForm } from "@/components/public/reviews/review-ui"
import {
  fetchReviewEligibility,
  submitCompanyReview,
  type ReviewEligibility,
} from "@/lib/reviews/reviews-api"

const DISMISSAL_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000

function dismissalKey(userId: string) {
  return `feastora:company-review-dismissed:${userId}`
}

function wasDismissedRecently(userId: string) {
  try {
    const raw = window.localStorage.getItem(dismissalKey(userId))
    if (!raw) return false
    const dismissedAt = Number(raw)
    return (
      Number.isFinite(dismissedAt) &&
      Date.now() - dismissedAt < DISMISSAL_COOLDOWN_MS
    )
  } catch {
    return false
  }
}

function rememberDismissal(userId: string) {
  try {
    window.localStorage.setItem(dismissalKey(userId), String(Date.now()))
  } catch {
    // Ignore storage errors; the modal can still be dismissed for this visit.
  }
}

type CompanyReviewContextValue = {
  eligibility: ReviewEligibility | null
  isLoading: boolean
  error: string | null
  openReview: () => void
  refreshEligibility: () => Promise<void>
}

const CompanyReviewContext = createContext<CompanyReviewContextValue | null>(
  null
)

export function useCompanyReview() {
  const context = useContext(CompanyReviewContext)
  if (!context) {
    throw new Error(
      "useCompanyReview must be used within a CompanyReviewProvider"
    )
  }
  return context
}

export function CompanyReviewProvider({
  userId,
  enabled,
  children,
}: {
  userId: string
  enabled: boolean
  children: ReactNode
}) {
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null)
  const [isLoading, setIsLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const autoOpenedRef = useRef(false)

  const refreshEligibility = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await fetchReviewEligibility()
      setEligibility(result)
      setError(null)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not check review eligibility"
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    fetchReviewEligibility(undefined, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setEligibility(result)
        setError(null)
        setIsLoading(false)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not check review eligibility"
        )
        setIsLoading(false)
      })
    return () => controller.abort()
  }, [enabled])

  useEffect(() => {
    if (!enabled || !eligibility?.company.canReview || autoOpenedRef.current) {
      return
    }
    if (wasDismissedRecently(userId)) return

    autoOpenedRef.current = true
    const timer = window.setTimeout(() => setOpen(true), 700)
    return () => window.clearTimeout(timer)
  }, [eligibility, enabled, userId])

  const openReview = useCallback(() => {
    try {
      window.localStorage.removeItem(dismissalKey(userId))
    } catch {
      // Ignore storage errors.
    }
    setOpen(true)
  }, [userId])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) {
      rememberDismissal(userId)
    }
  }

  async function handleSubmit(rating: number, comment: string) {
    try {
      await submitCompanyReview({ rating, comment })
      toast.success("Thank you for reviewing Feastora.")
      const updatedEligibility = await fetchReviewEligibility()
      setEligibility(updatedEligibility)
      setError(null)
      try {
        window.localStorage.removeItem(dismissalKey(userId))
      } catch {
        // Ignore storage errors.
      }
      setOpen(false)
      return true
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not submit your review"
      )
      return false
    }
  }

  const value = useMemo<CompanyReviewContextValue>(
    () => ({
      eligibility,
      isLoading,
      error,
      openReview,
      refreshEligibility,
    }),
    [eligibility, error, isLoading, openReview, refreshEligibility]
  )

  return (
    <CompanyReviewContext.Provider value={value}>
      {children}
      {enabled && (
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogContent
            showCloseButton={false}
            className="gap-0 overflow-hidden rounded-[24px] border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-0 shadow-[0_30px_80px_rgba(16,24,39,0.32)] sm:max-w-lg"
          >
            <div className="relative isolate overflow-hidden bg-[linear-gradient(135deg,var(--feastora-night)_0%,var(--feastora-deep)_100%)] px-6 pt-7 pb-6 text-[var(--feastora-white)] sm:px-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 -z-10 size-64 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.28),transparent_68%)]"
              />
              <DialogClose
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="absolute top-4 right-4 text-white/65 hover:bg-white/10 hover:text-white"
                  />
                }
              >
                <X />
                <span className="sr-only">Close</span>
              </DialogClose>
              <DialogHeader>
                <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
                  From our guests
                </p>
                <DialogTitle className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[var(--feastora-white)]">
                  Tell us about your Feastora experience
                </DialogTitle>
                <DialogDescription className="text-sm leading-6 text-white/65">
                  You&apos;ve completed and paid for two events. Share how it
                  went to help future guests celebrate with confidence.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="px-6 py-6 sm:px-7">
              {error ? (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              ) : eligibility?.company.hasReviewed ? (
                <p className="text-sm leading-6 text-[var(--feastora-muted)]">
                  Thank you for sharing your experience with Feastora.
                </p>
              ) : (
                <ReviewForm onSubmit={handleSubmit} />
              )}
            </div>

            <DialogFooter className="-mx-0 -mb-0 rounded-none border-t border-[var(--feastora-border)] bg-[var(--feastora-paper-soft)]/70 p-6 sm:px-7">
              <DialogClose
                render={
                  <Button
                    variant="outline"
                    className="h-10 rounded-full border-[var(--feastora-border)] bg-white px-5 text-sm font-semibold text-[var(--feastora-ink-soft)] hover:bg-[var(--feastora-accent-tint)] hover:text-[var(--feastora-ink)]"
                  />
                }
              >
                Not now
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </CompanyReviewContext.Provider>
  )
}

export function CompanyReviewSection() {
  const { eligibility, isLoading, error, openReview } = useCompanyReview()
  const prefersReducedMotion = useReducedMotion()
  const company = eligibility?.company

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-[28px] border border-white/10 bg-[var(--feastora-paper)] p-6 text-[var(--feastora-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:p-8"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
            <MessageSquareQuote className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
              From our guests
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold tracking-[-0.035em]">
              Tell us about your Feastora experience
            </h2>
            {error ? (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {error}
              </p>
            ) : isLoading ? (
              <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                Checking your review status...
              </p>
            ) : company?.canReview ? (
              <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--feastora-muted)]">
                You&apos;ve completed and paid for two events. Share your
                experience whenever you&apos;re ready.
              </p>
            ) : company?.hasReviewed ? (
              <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                Thank you for sharing your experience with Feastora.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                Complete and pay for two events to unlock a company review (
                {Math.min(company?.completedPaidEvents ?? 0, 2)}/2 completed).
              </p>
            )}
          </div>
        </div>

        {company?.canReview && (
          <Button
            type="button"
            size="lg"
            onClick={openReview}
            className="h-11 shrink-0 gap-2 rounded-full bg-[var(--feastora-accent)] px-5 font-semibold text-[var(--feastora-night)] hover:bg-[var(--feastora-accent-hover)]"
          >
            <Star className="size-4" aria-hidden="true" />
            Share your review
          </Button>
        )}
      </div>
    </motion.section>
  )
}
