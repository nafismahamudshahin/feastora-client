import { forwardPublicPackagesRequest } from "@/lib/public/packages-proxy"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  return forwardPublicPackagesRequest(
    `/api/reviews/packages/${encodeURIComponent(id)}`
  )
}
