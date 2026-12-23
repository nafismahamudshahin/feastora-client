import { forwardCustomerApiRequest } from "@/lib/customer/customer-api"

export const runtime = "nodejs"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ packageId: string }> }
) {
  const { packageId } = await params
  return forwardCustomerApiRequest(
    request,
    "DELETE",
    `/api/customer/saved-packages/${encodeURIComponent(packageId)}`
  )
}
