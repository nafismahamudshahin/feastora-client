import type {
  BookingStatusKey,
  TransactionStatus,
} from "@/lib/admin/overview-api"

export type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

// Customers
export type AdminCustomerRecord = {
  id: string
  name: string
  email: string
  image: string | null
  phoneNumber: string
  location: string
  createdAt: string | null
  isNew30d: boolean
  bookingCount: number
  completedCount: number
  paidCount: number
  totalSpentBdt: number
}

export type AdminCustomersResponse = {
  stats: {
    total: number
    newIn30d: number
    withBookings: number
    totalSpentBdt: number
  }
  customers: AdminCustomerRecord[]
  pagination: Pagination
}

// Packages
export type AdminPackageRecord = {
  id: string
  name: string
  category: string
  description: string
  imageUrl: string | null
  pricePerPerson: number
  minimumGuests: number
  menuItemCount: number
  managerId: string | null
  managerName: string
  managerEmail: string
  adminHidden: boolean
  adminHiddenReason: string
  managerSuspended: boolean
  isHidden: boolean
  bookingCount: number
  revenueBdt: number
  updatedAt: string | null
}

export type AdminPackagesResponse = {
  stats: {
    total: number
    visible: number
    hidden: number
    adminHidden: number
    managerHidden: number
    averagePriceBdt: number
  }
  categories: string[]
  packages: AdminPackageRecord[]
  pagination: Pagination
}

// Categories
export type AdminCategoryRecord = {
  id: string | null
  name: string
  description: string
  isCustom: boolean
  createdAt: string | null
  packageCount: number
  visibleCount: number
  hiddenCount: number
  minPriceBdt: number
  maxPriceBdt: number
  averagePriceBdt: number
  bookingCount: number
  revenueBdt: number
}

export type AdminCategoriesResponse = {
  stats: {
    totalCategories: number
    totalPackages: number
    averagePriceBdt: number
    topCategoryName: string | null
    topCategoryBookings: number
  }
  categories: AdminCategoryRecord[]
}

// Bookings
export type AdminBookingRecord = {
  id: string
  reference: string
  customer: {
    name: string
    email: string
    phoneNumber: string
  }
  package: {
    name: string
    category: string
    imageUrl: string | null
  }
  eventDate: string | null
  eventLocation: string
  guestCount: number
  notes: string
  totalAmountBdt: number
  status: BookingStatusKey
  paymentStatus: string
  paymentMethod: string | null
  providerReference: string | null
  statusHistory: {
    status: string
    at: string | null
    note: string
  }[]
  createdAt: string | null
  updatedAt: string | null
}

export type AdminBookingsResponse = {
  stats: {
    total: number
    active: number
    completed: number
    cancelled: number
  }
  bookings: AdminBookingRecord[]
  pagination: Pagination
}

// Transactions
export type AdminTransactionRecord = {
  id: string
  bookingId: string
  customer: string
  customerEmail: string
  packageName: string
  category: string
  method: string
  rawPaymentStatus: string
  bookingStatus: BookingStatusKey
  status: TransactionStatus
  providerReference: string | null
  guestCount: number | null
  amountBdt: number
  date: string | null
}

export type AdminTransactionsResponse = {
  stats: {
    totalCollectedBdt: number
    pendingCollectionBdt: number
    manualPendingCount: number
    averageTransactionBdt: number
  }
  transactions: AdminTransactionRecord[]
  pagination: Pagination
}

async function fetchAdminJson<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  fallbackError: string,
  signal?: AbortSignal
): Promise<T> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && String(value).trim() !== "") {
      query.set(key, String(value).trim())
    }
  }
  const qs = query.toString()
  const response = await fetch(qs ? `${path}?${qs}` : path, {
    cache: "no-store",
    signal,
  })
  const result = (await response.json()) as T & { error?: string }

  if (!response.ok) {
    throw new Error(result.error ?? fallbackError)
  }

  return result
}

export function fetchAdminCustomers(
  params: {
    search?: string
    filter?: string
    sort?: string
    page?: number
    limit?: number
  },
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminCustomersResponse>(
    "/api/admin/customers",
    params,
    "Could not load customers",
    signal
  )
}

export function fetchAdminPackages(
  params: {
    search?: string
    category?: string
    visibility?: string
    sort?: string
    page?: number
    limit?: number
  },
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminPackagesResponse>(
    "/api/admin/packages",
    params,
    "Could not load packages",
    signal
  )
}

export async function deleteAdminPackage(packageId: string) {
  const response = await fetch(
    `/api/admin/packages/${encodeURIComponent(packageId)}`,
    { method: "DELETE" }
  )
  const result = (await response.json()) as {
    deleted?: boolean
    error?: string
  }
  if (!response.ok) {
    throw new Error(result.error ?? "Could not delete package")
  }
  return result
}

export async function updateAdminPackageVisibility(
  packageId: string,
  payload: { hidden: boolean; reason?: string }
) {
  const response = await fetch(
    `/api/admin/packages/${encodeURIComponent(packageId)}/visibility`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  )
  const result = (await response.json()) as {
    id?: string
    name?: string
    adminHidden?: boolean
    managerSuspended?: boolean
    isHidden?: boolean
    error?: string
  }
  if (!response.ok) {
    throw new Error(result.error ?? "Could not update package visibility")
  }
  return result
}

export async function createAdminCategory(payload: {
  name: string
  description?: string
}) {
  const response = await fetch("/api/admin/categories", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  })
  const result = (await response.json()) as {
    category?: AdminCategoryRecord
    error?: string
  }
  if (!response.ok || !result.category) {
    throw new Error(result.error ?? "Could not create category")
  }
  return result.category
}

export async function deleteAdminCategory(categoryId: string) {
  const response = await fetch(
    `/api/admin/categories/${encodeURIComponent(categoryId)}`,
    { method: "DELETE" }
  )
  const result = (await response.json()) as {
    deleted?: boolean
    error?: string
  }
  if (!response.ok) {
    throw new Error(result.error ?? "Could not delete category")
  }
  return result
}

export function fetchAdminCategories(
  params: { search?: string; sort?: string },
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminCategoriesResponse>(
    "/api/admin/categories",
    params,
    "Could not load categories",
    signal
  )
}

export function fetchAdminBookings(
  params: {
    search?: string
    status?: string
    paymentStatus?: string
    sort?: string
    page?: number
    limit?: number
  },
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminBookingsResponse>(
    "/api/admin/bookings",
    params,
    "Could not load bookings",
    signal
  )
}

export function fetchAdminTransactions(
  params: {
    search?: string
    status?: string
    method?: string
    sort?: string
    page?: number
    limit?: number
  },
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminTransactionsResponse>(
    "/api/admin/transactions",
    params,
    "Could not load transactions",
    signal
  )
}
