"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Quote } from "lucide-react"

import { ReviewStars } from "@/components/public/reviews/review-ui"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { cn } from "@/lib/shared/utils"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  fetchCompanyReviews,
  type PublicReviewsResponse,
} from "@/lib/reviews/reviews-api"

const avatarTints = ["bg-[#f8ded2]", "bg-[#dce8d9]", "bg-[#f8e9c9]"]

export function TableStories() {
  const [data, setData] = useState<PublicReviewsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [api, setApi] = useState<CarouselApi>()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const controller = new AbortController()
    fetchCompanyReviews(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setData(result)
        setError(null)
        setIsLoading(false)
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load guest stories"
        )
        setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const reviews = useMemo(() => data?.reviews.slice(0, 6) ?? [], [data])
  const itemBasis =
    reviews.length <= 1
      ? "basis-[92%] sm:basis-[80%] lg:basis-[72%]"
      : reviews.length === 2
        ? "basis-[88%] sm:basis-[72%] lg:basis-[62%]"
        : "basis-[86%] sm:basis-[68%] lg:basis-[52%]"

  useEffect(() => {
    if (!api) return
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  useEffect(() => {
    if (!api || reviews.length <= 1) {
      return
    }
    const timer = window.setTimeout(() => {
      api.scrollNext()
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [api, reviews.length, selectedIndex])

  return (
    <section
      aria-labelledby="table-stories-title"
      className="relative isolate overflow-hidden bg-[#fbf6ec] py-16 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.12),transparent_65%)]"
      />
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
            At the table
          </p>
          <h2
            id="table-stories-title"
            className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-4xl"
          >
            Good food. Good stories.
          </h2>
          {data && data.reviewCount > 0 && (
            <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-[#eadfce] bg-white/80 px-4 py-2 text-xs font-semibold text-[var(--feastora-ink-soft)] shadow-[0_6px_20px_rgba(27,39,30,0.04)]">
              <ReviewStars rating={Math.round(data.averageRating)} />
              <span>
                {data.averageRating.toFixed(1)} from {data.reviewCount}{" "}
                {data.reviewCount === 1 ? "review" : "reviews"}
              </span>
            </div>
          )}
        </div>

        {isLoading ? (
          <p
            role="status"
            className="mt-12 text-center text-sm text-[var(--feastora-muted)] sm:mt-16"
          >
            Loading guest stories...
          </p>
        ) : error ? (
          <p
            role="alert"
            className="mt-12 text-center text-sm text-red-700 sm:mt-16"
          >
            {error}
          </p>
        ) : reviews.length === 0 ? (
          <p className="mx-auto mt-12 max-w-xl rounded-2xl border border-dashed border-[#e7dfd2] bg-white/70 px-6 py-10 text-center text-sm leading-6 text-[var(--feastora-muted)] sm:mt-16">
            Customer reviews will appear here after guests share their
            experience.
          </p>
        ) : (
          <div className="mt-8 sm:mt-10">
            <Carousel
              setApi={setApi}
              opts={{ loop: true, align: "center" }}
              aria-label="Guest reviews"
            >
              <CarouselContent className="-ml-5 items-center sm:-ml-6">
                {reviews.map((review, index) => {
                  const isActive = index === selectedIndex
                  return (
                    <CarouselItem
                      key={review.id}
                      className={cn(itemBasis, "pl-5 sm:pl-6")}
                    >
                      <motion.article
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, y: 12 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        onClick={() => {
                          if (!isActive) api?.scrollTo(index)
                        }}
                        className={cn(
                          "relative isolate overflow-hidden rounded-[30px] border bg-white transition-[min-height,transform,opacity,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-[34px]",
                          isActive
                            ? "min-h-[240px] scale-100 border-[#eadfce] px-6 py-7 opacity-100 shadow-[0_18px_50px_rgba(27,39,30,0.08)] sm:min-h-[260px] sm:px-9 sm:py-9"
                            : "min-h-[190px] scale-[0.94] border-[#e9e0d1] px-5 py-6 opacity-60 shadow-[0_8px_24px_rgba(27,39,30,0.04)] hover:opacity-85 sm:min-h-[210px] sm:px-7 sm:py-7",
                          !isActive && "cursor-pointer"
                        )}
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.16),transparent_68%)]"
                        />
                        <Quote
                          aria-hidden="true"
                          className="absolute top-6 right-6 size-10 text-[var(--feastora-accent)]/12 sm:top-7 sm:right-8 sm:size-14"
                        />

                        <ReviewStars rating={review.rating} />

                        <blockquote
                          className={cn(
                            "relative mt-4 font-serif leading-relaxed font-medium tracking-[-0.01em] text-[var(--feastora-ink)]",
                            isActive
                              ? "text-base sm:text-lg sm:leading-7"
                              : "text-sm sm:text-base"
                          )}
                        >
                          “{review.comment}”
                        </blockquote>

                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#f0e7d8] pt-4">
                          <ProfileAvatar
                            imageUrl={review.author.image}
                            initial={
                              review.author.name.trim().charAt(0).toUpperCase() ||
                              "F"
                            }
                            className={cn(
                              "size-9 font-serif text-sm font-semibold text-[var(--feastora-ink-soft)] shadow-[0_4px_12px_rgba(27,39,30,0.08)] sm:size-10",
                              avatarTints[index % avatarTints.length]
                            )}
                          />
                          <div>
                            <p className="text-xs font-semibold text-[var(--feastora-ink)] sm:text-sm">
                              {review.author.name}
                            </p>
                            <time
                              dateTime={review.createdAt}
                              className="mt-0.5 block text-[11px] text-[var(--feastora-muted)]"
                            >
                              {new Date(review.createdAt).toLocaleDateString(
                                "en-BD",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                }
                              )}
                            </time>
                          </div>
                          <span className="ml-auto hidden rounded-full border border-[#eadfce] bg-[var(--feastora-paper)] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[var(--feastora-muted)] uppercase sm:inline-flex">
                            Feastora guest
                          </span>
                        </div>
                      </motion.article>
                    </CarouselItem>
                  )
                })}
              </CarouselContent>

              {reviews.length > 1 && (
                <>
                  <CarouselPrevious className="z-20 left-1 size-9 border-[#eadfce] bg-white/95 text-[var(--feastora-ink)] shadow-[0_8px_24px_rgba(27,39,30,0.12)] backdrop-blur hover:border-[var(--feastora-accent)] hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-night)] sm:left-3 sm:size-10" />
                  <CarouselNext className="z-20 right-1 size-9 border-[#eadfce] bg-white/95 text-[var(--feastora-ink)] shadow-[0_8px_24px_rgba(27,39,30,0.12)] backdrop-blur hover:border-[var(--feastora-accent)] hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-night)] sm:right-3 sm:size-10" />
                </>
              )}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  )
}
