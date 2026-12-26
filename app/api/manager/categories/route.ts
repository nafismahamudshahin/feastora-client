import { forwardManagerApiRequest } from "@/lib/manager/manager-api"

export const runtime = "nodejs"

export function GET(request: Request) {
  return forwardManagerApiRequest(request, "GET", "/api/manager/categories")
}
