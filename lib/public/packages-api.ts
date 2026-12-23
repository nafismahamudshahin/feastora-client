import type { PublicCateringPackage } from "@/lib/public/package-types"

export const PUBLIC_PACKAGE_SORTS = [
  "recent",
  "price-low",
  "price-high",
] as const

export type PublicPackagesSort = (typeof PUBLIC_PACKAGE_SORTS)[number]

export type PublicPackagesRequest = {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sort?: PublicPackagesSort
  page?: number
  limit?: number
}

export type PublicPackagesResponse = {
  packages: PublicCateringPackage[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  facets: {
    categories: { name: string; count: number }[]
    minPrice: number | null
    maxPrice: number | null
  }
}

export function isPublicPackagesSort(
  value: string
): value is PublicPackagesSort {
  return PUBLIC_PACKAGE_SORTS.some((sort) => sort === value)
}

export function buildPublicPackagesUrl(request: PublicPackagesRequest) {
  const query = new URLSearchParams()

  if (request.search) query.set("search", request.search)
  if (request.category) query.set("category", request.category)
  if (request.minPrice !== undefined) {
    query.set("minPrice", String(request.minPrice))
  }
  if (request.maxPrice !== undefined) {
    query.set("maxPrice", String(request.maxPrice))
  }
  if (request.sort) query.set("sort", request.sort)
  if (request.page !== undefined && request.page > 1) {
    query.set("page", String(request.page))
  }
  if (request.limit !== undefined) {
    query.set("limit", String(request.limit))
  }

  const queryString = query.toString()
  return `/api/packages${queryString ? `?${queryString}` : ""}`
}

export async function fetchPublicPackages(
  request: PublicPackagesRequest,
  signal?: AbortSignal
): Promise<PublicPackagesResponse> {
  const response = await fetch(buildPublicPackagesUrl(request), {
    cache: "no-store",
    signal,
  })
  const result = (await response.json()) as Partial<PublicPackagesResponse> & {
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load catering packages")
  }

  if (!Array.isArray(result.packages) || !result.pagination || !result.facets) {
    throw new Error("The catering package service returned invalid data")
  }

  return result as PublicPackagesResponse
}

export async function fetchPublicPackage(
  packageId: string,
  signal?: AbortSignal
): Promise<PublicCateringPackage> {
  const response = await fetch(
    `/api/packages/${encodeURIComponent(packageId)}`,
    {
      cache: "no-store",
      signal,
    }
  )
  const result = (await response.json()) as {
    package?: PublicCateringPackage
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load this catering package")
  }

  if (!result.package || typeof result.package.id !== "string") {
    throw new Error("The catering package service returned invalid data")
  }

  return result.package
}
