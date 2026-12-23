export type PublicReview = {
  id: string
  rating: number
  comment: string
  createdAt: string
  author: {
    name: string
    image: string | null
  }
}

export type PublicReviewsResponse = {
  reviews: PublicReview[]
  reviewCount: number
  averageRating: number
}

export type ReviewEligibility = {
  eligiblePackageBookings: {
    id: string
    eventDate: string
  }[]
  company: {
    completedPaidEvents: number
    hasReviewed: boolean
    canReview: boolean
  }
}

type ReviewApiResponse = {
  reviews?: PublicReview[]
  reviewCount?: number
  averageRating?: number
  eligiblePackageBookings?: ReviewEligibility["eligiblePackageBookings"]
  company?: ReviewEligibility["company"]
  review?: { id: string }
  error?: string
}

async function requestReviews(
  path: string,
  fallbackMessage: string,
  init?: RequestInit
) {
  const response = await fetch(path, {
    cache: "no-store",
    ...init,
  })
  const result = (await response.json()) as ReviewApiResponse

  if (!response.ok) {
    throw new Error(result.error ?? fallbackMessage)
  }

  return result
}

function parsePublicReviews(result: ReviewApiResponse): PublicReviewsResponse {
  if (
    !Array.isArray(result.reviews) ||
    typeof result.reviewCount !== "number" ||
    typeof result.averageRating !== "number"
  ) {
    throw new Error("The review service returned invalid data")
  }

  return {
    reviews: result.reviews,
    reviewCount: result.reviewCount,
    averageRating: result.averageRating,
  }
}

export async function fetchPackageReviews(
  packageId: string,
  signal?: AbortSignal
) {
  const result = await requestReviews(
    `/api/reviews/packages/${encodeURIComponent(packageId)}`,
    "Could not load package reviews",
    { signal }
  )
  return parsePublicReviews(result)
}

export async function fetchCompanyReviews(signal?: AbortSignal) {
  const result = await requestReviews(
    "/api/reviews/company",
    "Could not load Feastora reviews",
    { signal }
  )
  return parsePublicReviews(result)
}

export async function fetchReviewEligibility(
  packageId?: string,
  signal?: AbortSignal
): Promise<ReviewEligibility> {
  const query = packageId ? `?packageId=${encodeURIComponent(packageId)}` : ""
  const result = await requestReviews(
    `/api/customer/reviews/eligibility${query}`,
    "Could not check review eligibility",
    { signal }
  )

  if (
    !Array.isArray(result.eligiblePackageBookings) ||
    !result.company ||
    typeof result.company.canReview !== "boolean" ||
    typeof result.company.hasReviewed !== "boolean" ||
    typeof result.company.completedPaidEvents !== "number"
  ) {
    throw new Error("The review service returned invalid eligibility data")
  }

  return {
    eligiblePackageBookings: result.eligiblePackageBookings,
    company: result.company,
  }
}

export async function submitPackageReview(input: {
  bookingId: string
  rating: number
  comment: string
}) {
  await requestReviews(
    "/api/customer/reviews/packages",
    "Could not submit your package review",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }
  )
}

export async function submitCompanyReview(input: {
  rating: number
  comment: string
}) {
  await requestReviews(
    "/api/customer/reviews/company",
    "Could not submit your Feastora review",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }
  )
}
