import type { BookingStatus, CateringBooking } from "@/lib/shared/booking-types"

type ManagerBookingsResponse = {
  booking?: CateringBooking
  bookings?: CateringBooking[]
  error?: string
}

async function requestManagerBookings(
  path: string,
  fallbackMessage: string,
  init?: RequestInit
) {
  const response = await fetch(path, { cache: "no-store", ...init })
  const result = (await response.json()) as ManagerBookingsResponse

  if (!response.ok) {
    throw new Error(result.error ?? fallbackMessage)
  }

  return result
}

export async function fetchManagerBookings() {
  const result = await requestManagerBookings(
    "/api/manager/bookings",
    "Could not load booking requests"
  )

  if (!Array.isArray(result.bookings)) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.bookings
}

export async function updateManagerBookingStatus(
  bookingId: string,
  status: BookingStatus
) {
  const result = await requestManagerBookings(
    `/api/manager/bookings/${encodeURIComponent(bookingId)}/status`,
    "Could not update booking progress",
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    }
  )

  if (!result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.booking
}

export async function updateManagerManualPayment(
  bookingId: string,
  action: "confirm" | "reject"
) {
  const result = await requestManagerBookings(
    `/api/manager/bookings/${encodeURIComponent(bookingId)}/payment`,
    "Could not update the payment",
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    }
  )

  if (!result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.booking
}
