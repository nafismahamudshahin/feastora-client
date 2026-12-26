import { forwardManagerApiRequest } from "@/lib/manager/manager-api"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

async function forwardPackageRequest(
  request: Request,
  method: "GET" | "PATCH" | "DELETE",
  context: RouteContext
) {
  const { id } = await context.params
  const packageId = encodeURIComponent(id)

  return forwardManagerApiRequest(
    request,
    method,
    `/api/manager/packages/${packageId}`
  )
}

export function GET(request: Request, context: RouteContext) {
  return forwardPackageRequest(request, "GET", context)
}

export function PATCH(request: Request, context: RouteContext) {
  return forwardPackageRequest(request, "PATCH", context)
}

export function DELETE(request: Request, context: RouteContext) {
  return forwardPackageRequest(request, "DELETE", context)
}
