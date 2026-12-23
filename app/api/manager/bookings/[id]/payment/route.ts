import { forwardManagerApiRequest } from "@/lib/manager/manager-api"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params
  return forwardManagerApiRequest(
    request,
    "PATCH",
    `/api/manager/bookings/${encodeURIComponent(id)}/payment`
  )
}
