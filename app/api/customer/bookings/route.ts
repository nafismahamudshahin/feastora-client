import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

const backendPath = "/api/customer/bookings"

export function GET(request: Request) {
  return forwardCustomerApiRequest(request, "GET", backendPath)
}

export function POST(request: Request) {
  return forwardCustomerApiRequest(request, "POST", backendPath)
}
