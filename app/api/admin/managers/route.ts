import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

const ALLOWED_PARAMS = ["search", "status", "sort", "page", "limit"] as const

export function GET(request: Request) {
  const incomingUrl = new URL(request.url)
  const forwardedParams = new URLSearchParams()

  for (const key of ALLOWED_PARAMS) {
    const value = incomingUrl.searchParams.get(key)
    if (value !== null && value !== "") {
      forwardedParams.set(key, value)
    }
  }

  const queryString = forwardedParams.toString()
  return forwardAdminApiRequest(
    request,
    "GET",
    queryString ? `/api/admin/managers?${queryString}` : "/api/admin/managers"
  )
}
