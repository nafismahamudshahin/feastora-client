import { forwardManagerApiRequest } from "@/lib/manager/manager-api"

export const runtime = "nodejs"

const backendPath = "/api/manager/packages"

export function GET(request: Request) {
  return forwardManagerApiRequest(request, "GET", backendPath)
}

export function POST(request: Request) {
  return forwardManagerApiRequest(request, "POST", backendPath)
}
