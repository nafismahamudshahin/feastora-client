export type ManagerMenuItem = {
  name: string
  category: string
  description: string
}

export type ManagerCateringPackage = {
  id: string
  name: string
  category: string
  description: string
  imageUrl?: string
  pricePerPerson: number
  minimumGuests: number
  menuItems: ManagerMenuItem[]
  createdAt: string
}

export type ManagerPackageInput = Omit<
  ManagerCateringPackage,
  "id" | "createdAt"
>

async function requestManagerPackages(
  path: string,
  fallbackMessage: string,
  init?: RequestInit
) {
  const response = await fetch(path, {
    cache: "no-store",
    ...init,
  })
  const result = (await response.json()) as {
    error?: string
    packages?: ManagerCateringPackage[]
    package?: ManagerCateringPackage
  }

  if (!response.ok) {
    throw new Error(result.error ?? fallbackMessage)
  }

  return result
}

export async function fetchManagerPackages() {
  const result = await requestManagerPackages(
    "/api/manager/packages",
    "Could not load your packages"
  )

  if (!Array.isArray(result.packages)) {
    throw new Error("The package service returned an invalid response")
  }

  return result.packages
}

export async function fetchManagerPackage(packageId: string) {
  const result = await requestManagerPackages(
    `/api/manager/packages/${encodeURIComponent(packageId)}`,
    "Could not load this package"
  )

  if (!result.package) {
    throw new Error("The package service returned an invalid response")
  }

  return result.package
}

export async function createManagerPackage(packageData: ManagerPackageInput) {
  await requestManagerPackages(
    "/api/manager/packages",
    "Could not save your package",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(packageData),
    }
  )
}

export async function updateManagerPackage(
  packageId: string,
  packageData: ManagerPackageInput
) {
  await requestManagerPackages(
    `/api/manager/packages/${encodeURIComponent(packageId)}`,
    "Could not save your package",
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(packageData),
    }
  )
}
