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
    `/api/admin/categories/${encodeURIComponent(id)}`
  )
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  return forwardAdminApiRequest(
    request,
    "DELETE",
    `/api/admin/categories/${encodeURIComponent(id)}`
  )
}
