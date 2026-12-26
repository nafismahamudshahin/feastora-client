import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params
  return forwardCustomerApiRequest(
    request,
    "PATCH",
    `/api/customer/bookings/${encodeURIComponent(id)}/cancel`
  )
}
