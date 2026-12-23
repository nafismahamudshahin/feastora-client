import { forwardPublicPackagesRequest } from "@/lib/public/packages-proxy"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.toString()
  return forwardPublicPackagesRequest(
    `/api/packages${query ? `?${query}` : ""}`
  )
}
