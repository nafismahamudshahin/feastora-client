import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  return forwardAdminApiRequest(
    request,
    "GET",
    `/api/admin/customers/${encodeURIComponent(id)}`
  )
}
