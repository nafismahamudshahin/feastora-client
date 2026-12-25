export type OverviewRange = "3m" | "6m" | "12m"

export type TransactionStatus =
  | "Paid"
  | "Pending"
  | "Due"
  | "Awaiting Review"
  | "Checkout"
  | "Failed"
  | "Refunded"
  | "Cancelled"

export type BookingStatusKey =
  | "requested"
  | "confirmed"
  | "preparing"
  | "in_progress"
  | "completed"
  | "cancelled"

export type AdminOverview = {
  range: OverviewRange
  generatedAt: string | null
  stats: {
    customers: number
    newCustomers30d: number
    managers: number
    packages: number
    categories: number
    bookings: number
    activeBookings: number
    cancelledBookings: number
    completedEvents: number
    completionRate: number
    paidBookings: number
    revenueReceivedBdt: number
    averageBookingValueBdt: number
    pendingCollectionCount: number
    pendingCollectionBdt: number
    manualPendingCount: number
    revenueChangePercent: number
    bookingsChangePercent: number
  }
  monthlyRevenue: {
    month: string
    label: string
    revenue: number
    bookings: number
  }[]
  statusBreakdown: {
    status: BookingStatusKey
    count: number
  }[]
  paymentMethods: {
    method: string
    count: number
    amountBdt: number
  }[]
  popularPackages: {
    id: string
    name: string
    category: string
    bookings: number
    revenueBdt: number
  }[]
  transactions: {
    id: string
    customer: string
    caterer: string
    category: string
    method: string
    amountBdt: number
    guestCount: number | null
    status: TransactionStatus
    updatedAt: string | null
  }[]
}

type AdminOverviewResponse = Partial<AdminOverview> & { error?: string }

export async function fetchAdminOverview(
  range: OverviewRange = "6m",
  signal?: AbortSignal
): Promise<AdminOverview> {
  const response = await fetch(
    `/api/admin/overview?range=${encodeURIComponent(range)}`,
    { cache: "no-store", signal }
  )
  const result = (await response.json()) as AdminOverviewResponse

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load platform overview")
  }

  if (!result.stats || !Array.isArray(result.monthlyRevenue)) {
    throw new Error("The overview service returned invalid data")
  }

  const rawStats = result.stats
  return {
    range: result.range ?? range,
    generatedAt: result.generatedAt ?? null,
    stats: {
      customers: rawStats.customers ?? 0,
      newCustomers30d: rawStats.newCustomers30d ?? 0,
      managers: rawStats.managers ?? 0,
      packages: rawStats.packages ?? 0,
      categories: rawStats.categories ?? 0,
      bookings: rawStats.bookings ?? 0,
      activeBookings: rawStats.activeBookings ?? 0,
      cancelledBookings: rawStats.cancelledBookings ?? 0,
      completedEvents: rawStats.completedEvents ?? 0,
      completionRate: rawStats.completionRate ?? 0,
      paidBookings: rawStats.paidBookings ?? 0,
      revenueReceivedBdt: rawStats.revenueReceivedBdt ?? 0,
      averageBookingValueBdt: rawStats.averageBookingValueBdt ?? 0,
      pendingCollectionCount: rawStats.pendingCollectionCount ?? 0,
      pendingCollectionBdt: rawStats.pendingCollectionBdt ?? 0,
      manualPendingCount: rawStats.manualPendingCount ?? 0,
      revenueChangePercent: rawStats.revenueChangePercent ?? 0,
      bookingsChangePercent: rawStats.bookingsChangePercent ?? 0,
    },
    monthlyRevenue: result.monthlyRevenue.map((item) => ({
      month: item.month,
      label: item.label ?? item.month,
      revenue: item.revenue ?? 0,
      bookings: item.bookings ?? 0,
    })),
    statusBreakdown: Array.isArray(result.statusBreakdown)
      ? result.statusBreakdown
      : [],
    paymentMethods: Array.isArray(result.paymentMethods)
      ? result.paymentMethods
      : [],
    popularPackages: Array.isArray(result.popularPackages)
      ? result.popularPackages
      : [],
    transactions: Array.isArray(result.transactions)
      ? result.transactions.map((item) => ({
          id: item.id,
          customer: item.customer,
          caterer: item.caterer,
          category: item.category ?? "",
          method: item.method,
          amountBdt: item.amountBdt ?? 0,
          guestCount: item.guestCount ?? null,
          status: item.status,
          updatedAt: item.updatedAt ?? null,
        }))
      : [],
  }
}
