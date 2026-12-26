import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params
  return forwardCustomerApiRequest(
    request,
    "GET",
    `/api/customer/bookings/${encodeURIComponent(id)}`
  )
}
