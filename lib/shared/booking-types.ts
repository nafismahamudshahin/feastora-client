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
  | "not_due"
  | "due"
  | "checkout_pending"
  | "manual_pending"
  | "paid"
  | "failed"
  | "refunded"

export type ManualPaymentChannel =
  | "bkash"
  | "nagad"
  | "rocket"
  | "bank"
  | "cash"

export type ManualPaymentDetails = {
  channel: ManualPaymentChannel
  senderName: string
  senderNumber?: string
  transactionId?: string
  paidDate?: string
  note?: string
}

export type CateringBooking = {
  id: string
  packageId: string
  package: {
    name: string
    category: string
    description?: string
    imageUrl?: string
    pricePerPerson: number
    minimumGuests: number
    menuItems?: {
      name: string
      category: string
      description: string
      imageUrl?: string
    }[]
  }
  manager?: {
    name: string
    image: string | null
    location: string | null
    phoneNumber: string | null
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
    providerReference?: string | null
    manualDetails?: ManualPaymentDetails
    requestedAt?: string
    paidAt?: string
  }
  createdAt: string
  updatedAt: string
}
