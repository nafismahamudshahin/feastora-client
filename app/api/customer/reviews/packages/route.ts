import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

export async function POST(request: Request) {
  return forwardCustomerApiRequest(
    request,
    "POST",
    "/api/customer/reviews/packages"
  )
}
