import { forwardManagerApiRequest } from "@/lib/manager/manager-api"

export const runtime = "nodejs"

const ALLOWED_RANGES = new Set(["3m", "6m", "12m"])

export function GET(request: Request) {
  const url = new URL(request.url)
  const requestedRange = url.searchParams.get("range") ?? "6m"
  const range = ALLOWED_RANGES.has(requestedRange) ? requestedRange : "6m"

  return forwardManagerApiRequest(
    request,
    "GET",
    `/api/manager/overview?range=${encodeURIComponent(range)}`
  )
}
