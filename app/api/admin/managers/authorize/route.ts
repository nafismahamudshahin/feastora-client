import { forwardAdminApiRequest } from "@/lib/admin/admin-api"

export const runtime = "nodejs"

export function POST(request: Request) {
  return forwardAdminApiRequest(request, "POST", "/api/admin/managers/authorize")
}
