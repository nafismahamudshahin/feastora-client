import type { BookingStatus } from "@/lib/shared/booking-types"

export type ManagerOverviewRange = "3m" | "6m" | "12m"

export type ManagerSuspensionInfo = {
  active: boolean
  type: "temporary" | "lifetime" | null
  days: number | null
  suspendedAt: string | null
  until: string | null
  reason: string
  remainingDays: number | null
}

export type ManagerPendingAction = {
  id: string
  actionType: "booking_request" | "manual_payment"
  status: BookingStatus
  customerName: string
  customerPhone: string
  packageName: string
  packageCategory: string
  eventDate: string | null
  eventLocation: string
  guestCount: number
  amountBdt: number
}

export type ManagerUpcomingEvent = {
  id: string
  status: BookingStatus
  customerName: string
  packageName: string
  packageCategory: string
  eventDate: string | null
  eventLocation: string
  guestCount: number
  amountBdt: number
}

export type ManagerTopPackage = {
  id: string
  name: string
  category: string
  imageUrl: string | null
  pricePerPerson: number
  minimumGuests: number
  bookingCount: number
  revenueBdt: number
  adminHidden: boolean
  isHidden: boolean
}

export type ManagerOverview = {
  range: ManagerOverviewRange
  generatedAt: string | null
  suspension: ManagerSuspensionInfo
  stats: {
    totalPackages: number
    visiblePackages: number
    hiddenPackages: number
    totalBookings: number
    pendingRequests: number
    upcomingEvents: number
    completedEvents: number
    cancelledBookings: number
    completionRate: number
    paidBookings: number
    revenueReceivedBdt: number
    pendingCollectionBdt: number
    manualPendingCount: number
    totalGuestsServed: number
    revenueChangePercent: number
    bookingsChangePercent: number
  }
  monthlyTrend: {
    month: string
    label: string
    revenue: number
    bookings: number
  }[]
  statusBreakdown: {
    status: BookingStatus
    count: number
  }[]
  topPackages: ManagerTopPackage[]
  pendingActions: ManagerPendingAction[]
  upcomingSchedule: ManagerUpcomingEvent[]
}

export async function fetchManagerOverview(
  range: ManagerOverviewRange = "6m",
  signal?: AbortSignal
): Promise<ManagerOverview> {
  const response = await fetch(
    `/api/manager/overview?range=${encodeURIComponent(range)}`,
    { cache: "no-store", signal }
  )
  const result = (await response.json()) as Partial<ManagerOverview> & {
    error?: string
  }

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load your manager overview")
  }

  if (!result.stats || !Array.isArray(result.monthlyTrend)) {
    throw new Error("The manager overview service returned invalid data")
  }

  return {
    range: result.range ?? range,
    generatedAt: result.generatedAt ?? null,
    suspension: result.suspension ?? {
      active: false,
      type: null,
      days: null,
      suspendedAt: null,
      until: null,
      reason: "",
      remainingDays: null,
    },
    stats: result.stats,
    monthlyTrend: result.monthlyTrend,
    statusBreakdown: Array.isArray(result.statusBreakdown)
      ? result.statusBreakdown
      : [],
    topPackages: Array.isArray(result.topPackages) ? result.topPackages : [],
    pendingActions: Array.isArray(result.pendingActions)
      ? result.pendingActions
      : [],
    upcomingSchedule: Array.isArray(result.upcomingSchedule)
      ? result.upcomingSchedule
      : [],
  }
}
