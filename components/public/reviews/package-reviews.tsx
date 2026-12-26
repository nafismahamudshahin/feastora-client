"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/shared/auth-client"
import {
  fetchPackageReviews,
  fetchReviewEligibility,
  submitPackageReview,
  type PublicReviewsResponse,
  type ReviewEligibility,
} from "@/lib/reviews/reviews-api"
import { ReviewForm, ReviewList, ReviewStars } from "./review-ui"

export function PackageReviews({ packageId }: { packageId: string }) {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const isCustomer = session?.user?.role === "customer"
  const [reviews, setReviews] = useState<PublicReviewsResponse | null>(null)
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [eligibilityError, setEligibilityError] = useState<string | null>(null)
  const [selectedBookingId, setSelectedBookingId] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    fetchPackageReviews(packageId, controller.signal)
      .then(setReviews)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load package reviews"
          )
        }
      })
    return () => controller.abort()
  }, [packageId])

  useEffect(() => {
    if (sessionPending || !isCustomer) return

    const controller = new AbortController()
    fetchReviewEligibility(packageId, controller.signal)
      .then((result) => {
        setEligibility(result)
        setEligibilityError(null)
        setSelectedBookingId((current) =>
          result.eligiblePackageBookings.some(
            (booking) => booking.id === current
          )
            ? current
            : (result.eligiblePackageBookings[0]?.id ?? "")
        )
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setEligibilityError(
            requestError instanceof Error
              ? requestError.message
              : "Could not check review eligibility"
          )
        }
      })
    return () => controller.abort()
  }, [isCustomer, packageId, sessionPending])

  async function handleSubmit(rating: number, comment: string) {
    if (!selectedBookingId) return false
    try {
      await submitPackageReview({
        bookingId: selectedBookingId,
        rating,
        comment,
      })
      toast.success("Your package review has been published.")
      const [updatedReviews, updatedEligibility] = await Promise.all([
        fetchPackageReviews(packageId),
        fetchReviewEligibility(packageId),
      ])
      setReviews(updatedReviews)
      setEligibility(updatedEligibility)
      setSelectedBookingId(
        updatedEligibility.eligiblePackageBookings[0]?.id ?? ""
      )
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

  return (
    <section
      id="reviews"
      className="mt-14 scroll-mt-24 border-t border-[#e9e1d5] pt-10 sm:mt-16 sm:pt-12"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
            Guest feedback
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[var(--feastora-ink)] sm:text-4xl">
            Package reviews
          </h2>
        </div>
        {reviews && reviews.reviewCount > 0 && (
          <div className="flex items-center gap-2 text-sm text-[var(--feastora-muted)]">
            <ReviewStars rating={Math.round(reviews.averageRating)} />
            <span>
              {reviews.averageRating.toFixed(1)} ({reviews.reviewCount}{" "}
              {reviews.reviewCount === 1 ? "review" : "reviews"})
            </span>
          </div>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : (
        <ReviewList
          reviews={reviews?.reviews ?? []}
          emptyMessage="No reviews for this package yet."
        />
      )}

      {isCustomer && (
        <div className="mt-7 rounded-2xl border border-[#eee5d7] bg-white p-5 sm:p-6">
          <h3 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
            Share your experience
          </h3>
          {eligibilityError ? (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {eligibilityError}
            </p>
          ) : eligibility?.eligiblePackageBookings.length ? (
            <div className="mt-4 space-y-4">
              {eligibility.eligiblePackageBookings.length > 1 && (
                <label className="block text-sm font-medium text-[var(--feastora-ink)]">
                  Choose the event
                  <select
                    value={selectedBookingId}
                    onChange={(event) =>
                      setSelectedBookingId(event.target.value)
                    }
                    className="mt-2 h-11 w-full rounded-xl border border-[#e7dfd2] bg-white px-3 text-sm"
                  >
                    {eligibility.eligiblePackageBookings.map((booking) => (
                      <option key={booking.id} value={booking.id}>
                        Event on{" "}
                        {new Date(booking.eventDate).toLocaleDateString(
                          "en-BD"
                        )}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <ReviewForm
                onSubmit={handleSubmit}
                disabled={!selectedBookingId}
              />
            </div>
          ) : (
            <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
              After your event is completed and paid, you can leave a review
              here.
            </p>
          )}
        </div>
      )}
    </section>
  )
}
