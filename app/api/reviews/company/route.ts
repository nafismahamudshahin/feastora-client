import { forwardPublicPackagesRequest } from "@/lib/public/packages-proxy"

export const runtime = "nodejs"

export async function GET() {
  return forwardPublicPackagesRequest("/api/reviews/company")
}
