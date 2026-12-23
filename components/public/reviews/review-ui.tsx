"use client"

import { useState, type FormEvent } from "react"
import { Star } from "lucide-react"

import { ProfileAvatar } from "@/components/shared/profile-avatar"
import type { PublicReview } from "@/lib/reviews/reviews-api"

export function ReviewStars({
  rating,
  interactive = false,
  onChange,
}: {
  rating: number
  interactive?: boolean
  onChange?: (rating: number) => void
}) {
  return (
    <div
      className="flex items-center gap-1"
      role={interactive ? "group" : "img"}
      aria-label={interactive ? "Choose a rating" : `${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) =>
        interactive ? (
          <button
            key={value}
            type="button"
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            aria-pressed={rating === value}
            onClick={() => onChange?.(value)}
            className="rounded-sm text-[var(--feastora-accent)] transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--feastora-accent-deep)]"
          >
            <Star
              className={`size-5 ${value <= rating ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        ) : (
          <Star
            key={value}
            className={`size-4 ${value <= rating ? "fill-current text-[var(--feastora-accent)]" : "text-[var(--feastora-border)]"}`}
            aria-hidden="true"
          />
        )
      )}
    </div>
  )
}

export function ReviewForm({
  onSubmit,
  disabled = false,
  submitLabel = "Share review",
}: {
  onSubmit: (rating: number, comment: string) => Promise<boolean>
  disabled?: boolean
  submitLabel?: string
}) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const submitted = await onSubmit(rating, comment.trim())
      if (submitted) {
        setRating(5)
        setComment("")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium text-[var(--feastora-ink)]">
          Your rating
        </p>
        <ReviewStars rating={rating} interactive onChange={setRating} />
      </div>
      <label className="block text-sm font-medium text-[var(--feastora-ink)]">
        Your review
        <textarea
          required
          minLength={3}
          maxLength={1000}
          rows={4}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Tell others about your experience..."
          className="mt-2 w-full resize-y rounded-xl border border-[var(--feastora-border)] bg-white px-4 py-3 text-sm text-[var(--feastora-ink)] transition outline-none placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/15"
        />
      </label>
      <button
        type="submit"
        disabled={disabled || isSubmitting}
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--feastora-accent)] px-5 text-sm font-semibold text-[var(--feastora-ink)] transition hover:bg-[var(--feastora-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Submitting..." : submitLabel}
      </button>
    </form>
  )
}

export function ReviewList({
  reviews,
  emptyMessage,
}: {
  reviews: PublicReview[]
  emptyMessage: string
}) {
  if (!reviews.length) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--feastora-border)] bg-white/70 p-6 text-sm text-[var(--feastora-muted)]">
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {reviews.map((review) => (
        <article
          key={review.id}
          className="rounded-2xl border border-[#eee5d7] bg-white p-5 shadow-[0_8px_24px_rgba(27,39,30,0.04)]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <ProfileAvatar
                imageUrl={review.author.image}
                initial={
                  review.author.name.trim().charAt(0).toUpperCase() || "F"
                }
                className="size-11 text-sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[var(--feastora-ink)]">
                  {review.author.name}
                </p>
                <time
                  dateTime={review.createdAt}
                  className="text-xs text-[var(--feastora-muted)]"
                >
                  {new Date(review.createdAt).toLocaleDateString("en-BD", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </time>
              </div>
            </div>
            <ReviewStars rating={review.rating} />
          </div>
          <p className="mt-4 text-sm leading-6 text-[var(--feastora-ink-soft)]">
            {review.comment}
          </p>
        </article>
      ))}
    </div>
  )
}
