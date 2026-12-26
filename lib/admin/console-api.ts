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

export type AdminCustomerDetailsResponse = {
  customer: {
    id: string
    name: string
    email: string
    role: string
    image: string | null
    phoneNumber: string
    location: string
    bio: string
    createdAt: string | null
  }
  bookings: {
    id: string
    reference: string
    packageName: string
    eventDate: string | null
    guestCount: number
    status: string
    paymentStatus: string
    totalAmountBdt: number
    createdAt: string | null
  }[]
}

export type AdminPackageEditable = {
  id: string
  name: string
  category: string
  description: string
  imageUrl: string
  imageUrls: string[]
  pricePerPerson: number
  minimumGuests: number
  menuItems: {
    name: string
    category: string
    description: string
    imageUrl?: string
  }[]
  adminHidden: boolean
  managerSuspended: boolean
}

// Categories
export type AdminCategoryRecord = {
  id: string | null
  name: string
  description: string
  imageUrl?: string
  icon?: string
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
  managerId?: string | null
  managerName?: string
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
  managers?: { id: string; name: string }[]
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

export function fetchAdminCustomerDetails(
  customerId: string,
  signal?: AbortSignal
) {
  return fetchAdminJson<AdminCustomerDetailsResponse>(
    `/api/admin/customers/${encodeURIComponent(customerId)}`,
    {},
    "Could not load customer details",
    signal
  )
}

export async function updateUserRole(
  userId: string,
  role: "customer" | "manager" | "admin"
) {
  const response = await fetch(
    `/api/admin/customers/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    }
  )
  const result = (await response.json()) as {
    id?: string
    name?: string
    role?: string
    error?: string
  }
  if (!response.ok) {
    throw new Error(result.error ?? "Could not update user role")
  }
  return result
}

export async function fetchAdminPackageDetails(
  packageId: string,
  signal?: AbortSignal
): Promise<AdminPackageEditable> {
  const result = await fetchAdminJson<{ package: AdminPackageEditable }>(
    `/api/admin/packages/${encodeURIComponent(packageId)}`,
    {},
    "Could not load package details",
    signal
  )
  return result.package
}

export async function updateAdminPackage(
  packageId: string,
  payload: Omit<
    AdminPackageEditable,
    "id" | "adminHidden" | "managerSuspended"
  >
) {
  const response = await fetch(
    `/api/admin/packages/${encodeURIComponent(packageId)}`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  )
  const result = (await response.json()) as {
    package?: AdminPackageEditable
    error?: string
  }
  if (!response.ok || !result.package) {
    throw new Error(result.error ?? "Could not update package")
  }
  return result.package
}

export async function createAdminCategory(payload: {
  name: string
  description?: string
  imageUrl?: string
  icon?: string
  upsertMetadata?: boolean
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

export async function updateAdminCategory(
  categoryId: string,
  payload: {
    name: string
    description?: string
    imageUrl?: string
    icon?: string
  }
) {
  const response = await fetch(
    `/api/admin/categories/${encodeURIComponent(categoryId)}`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  )
  const result = (await response.json()) as {
    category?: AdminCategoryRecord
    error?: string
  }
  if (!response.ok || !result.category) {
    throw new Error(result.error ?? "Could not update category")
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
    managerId?: string
    dateFrom?: string
    dateTo?: string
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
