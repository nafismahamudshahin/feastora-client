import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

const ALLOWED_PARAMS = ["search", "sort"] as const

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
    qs ? `/api/admin/categories?${qs}` : "/api/admin/categories"
  )
}

export function POST(request: Request) {
  return forwardAdminApiRequest(request, "POST", "/api/admin/categories")
}
