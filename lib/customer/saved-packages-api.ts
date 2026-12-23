import type { PublicCateringPackage } from "@/lib/public/package-types"

export type SavedPackagesResponse = {
  packageIds: string[]
  packages: PublicCateringPackage[]
}

type SavedPackagesApiResult = Partial<SavedPackagesResponse> & {
  error?: string
}

async function requestSavedPackages(
  path: string,
  method: "GET" | "POST" | "DELETE",
  init?: RequestInit
): Promise<SavedPackagesResponse> {
  const response = await fetch(path, {
    cache: "no-store",
    method,
    ...init,
  })
  const result = (await response.json()) as SavedPackagesApiResult

  if (!response.ok) {
    throw new Error(result.error ?? "Could not update saved packages")
  }

  if (!Array.isArray(result.packageIds) || !Array.isArray(result.packages)) {
    throw new Error("The saved packages service returned invalid data")
  }

  return {
    packageIds: result.packageIds,
    packages: result.packages,
  }
}

export function fetchSavedPackages() {
  return requestSavedPackages("/api/customer/saved-packages", "GET")
}

export function savePackage(packageId: string) {
  return requestSavedPackages("/api/customer/saved-packages", "POST", {
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ packageId }),
  })
}

export function unsavePackage(packageId: string) {
  return requestSavedPackages(
    `/api/customer/saved-packages/${encodeURIComponent(packageId)}`,
    "DELETE"
  )
}
