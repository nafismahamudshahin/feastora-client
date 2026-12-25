export type ManagerStatusFilter = "all" | "active" | "suspended"
export type ManagerSortOption =
  | "recent"
  | "packages-high"
  | "packages-low"
  | "name"

export type ManagerSuspension = {
  active: boolean
  type: "temporary" | "lifetime" | null
  days: number | null
  suspendedAt: string | null
  until: string | null
  reason: string
  remainingDays: number | null
}

export type AdminManagerRecord = {
  id: string
  name: string
  email: string
  image: string | null
  phoneNumber: string
  location: string
  bio: string
  createdAt: string | null
  packageCount: number
  bookingCount: number
  suspension: ManagerSuspension
}

export type AdminManagersStats = {
  total: number
  active: number
  suspended: number
  lifetimeSuspended: number
  temporarySuspended: number
  totalPackages: number
  hiddenPackages: number
}

export type AdminManagersResponse = {
  stats: AdminManagersStats
  managers: AdminManagerRecord[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  filters: {
    search: string
    status: ManagerStatusFilter
    sort: ManagerSortOption
  }
}

export type ManagerSuspensionPayload =
  | {
      action: "suspend"
      type: "temporary"
      days: number
      reason?: string
    }
  | {
      action: "suspend"
      type: "lifetime"
      reason?: string
    }
  | {
      action: "unsuspend"
    }

export async function fetchAdminManagers(
  params: {
    search?: string
    status?: ManagerStatusFilter
    sort?: ManagerSortOption
    page?: number
    limit?: number
  },
  signal?: AbortSignal
): Promise<AdminManagersResponse> {
  const query = new URLSearchParams()
  if (params.search?.trim()) query.set("search", params.search.trim())
  if (params.status) query.set("status", params.status)
  if (params.sort) query.set("sort", params.sort)
  if (params.page) query.set("page", String(params.page))
  if (params.limit) query.set("limit", String(params.limit))

  const response = await fetch(`/api/admin/managers?${query.toString()}`, {
    cache: "no-store",
    signal,
  })
  const result = (await response.json()) as Partial<AdminManagersResponse> & {
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load managers")
  }

  if (!result.stats || !Array.isArray(result.managers) || !result.pagination) {
    throw new Error("The managers service returned invalid data")
  }

  return {
    stats: result.stats,
    managers: result.managers,
    pagination: result.pagination,
    filters: result.filters ?? {
      search: params.search ?? "",
      status: params.status ?? "all",
      sort: params.sort ?? "recent",
    },
  }
}

export async function updateManagerSuspension(
  managerId: string,
  payload: ManagerSuspensionPayload
): Promise<{ manager: AdminManagerRecord; affectedPackageCount: number }> {
  const response = await fetch(
    `/api/admin/managers/${encodeURIComponent(managerId)}/suspension`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  )

  const result = (await response.json()) as {
    manager?: AdminManagerRecord
    affectedPackageCount?: number
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error ?? "Could not update manager suspension")
  }

  if (!result.manager) {
    throw new Error("The server returned an invalid manager record")
  }

  return {
    manager: result.manager,
    affectedPackageCount:
      result.affectedPackageCount ?? result.manager.packageCount,
  }
}
