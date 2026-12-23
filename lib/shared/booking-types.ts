export const BOOKING_STATUSES = [
  "requested",
  "confirmed",
  "preparing",
  "in_progress",
  "completed",
  "cancelled",
] as const

export type BookingStatus = (typeof BOOKING_STATUSES)[number]
export type BookingPaymentMethod = "stripe" | "sslcommerz" | "manual"
export type BookingPaymentStatus =
  "not_due" | "due" | "checkout_pending" | "manual_pending" | "paid"

export type CateringBooking = {
  id: string
  packageId: string
  package: {
    name: string
    category: string
    imageUrl?: string
    pricePerPerson: number
    minimumGuests: number
  }
  customer: {
    name: string
    email: string
    phoneNumber: string
  }
  eventDate: string
  eventLocation: string
  guestCount: number
  notes: string
  totalAmountInPaisa: number
  status: BookingStatus
  statusHistory: {
    status: BookingStatus
    at: string
    by: string
    note: string
  }[]
  payment: {
    status: BookingPaymentStatus
    method: BookingPaymentMethod | null
    checkoutUrl?: string | null
    requestedAt?: string
    paidAt?: string
  }
  createdAt: string
  updatedAt: string
}
