import {
  forwardAuthenticatedApiRequest,
  type AuthenticatedApiMethod,
} from "@/lib/shared/authenticated-api"

type ManagerApiMethod = AuthenticatedApiMethod

export async function forwardManagerApiRequest(
  request: Request,
  method: ManagerApiMethod,
  backendPath: string
) {
  return forwardAuthenticatedApiRequest(
    request,
    method,
    backendPath,
    "manager",
    "Only managers can manage catering packages"
  )
}
