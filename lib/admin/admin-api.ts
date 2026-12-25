import {
  forwardAuthenticatedApiRequest,
  type AuthenticatedApiMethod,
} from "@/lib/shared/authenticated-api"

export async function forwardAdminApiRequest(
  request: Request,
  method: AuthenticatedApiMethod,
  backendPath: string
) {
  return forwardAuthenticatedApiRequest(
    request,
    method,
    backendPath,
    "admin",
    "Admin access is required"
  )
}
