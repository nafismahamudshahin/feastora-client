import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const search = new URL(request.url).search
  return forwardCustomerApiRequest(
    request,
    "GET",
    `/api/customer/reviews/eligibility${search}`
  )
}
