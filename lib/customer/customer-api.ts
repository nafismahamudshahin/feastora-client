import {
  forwardAuthenticatedApiRequest,
  type AuthenticatedApiMethod,
} from "@/lib/shared/authenticated-api"

export async function forwardCustomerApiRequest(
  request: Request,
  method: AuthenticatedApiMethod,
  backendPath: string
) {
  return forwardAuthenticatedApiRequest(
    request,
    method,
    backendPath,
    "customer",
    "Only customer accounts can book catering packages"
  )
}
