import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

const ALLOWED_PARAMS = [
  "search",
  "status",
  "method",
  "sort",
  "page",
  "limit",
] as const

export function GET(request: Request) {
  const incomingUrl = new URL(request.url)
  const params = new URLSearchParams()
  for (const key of ALLOWED_PARAMS) {
    const value = incomingUrl.searchParams.get(key)
    if (value !== null && value !== "") params.set(key, value)
  }
  const qs = params.toString()
  return forwardAdminApiRequest(
    request,
    "GET",
    qs ? `/api/admin/transactions?${qs}` : "/api/admin/transactions"
  )
}
