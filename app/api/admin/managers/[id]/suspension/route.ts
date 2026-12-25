import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  return forwardAdminApiRequest(
    request,
    "PATCH",
    `/api/admin/managers/${encodeURIComponent(id)}/suspension`
  )
}
