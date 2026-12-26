import type {
  BookingPaymentMethod,
  CateringBooking,
  ManualPaymentDetails,
} from "@/lib/shared/booking-types"

type BookingResponse = {
  booking?: CateringBooking
  bookings?: CateringBooking[]
  checkoutUrl?: string
  paymentConfirmed?: boolean
  error?: string
}

async function requestCustomerBookings(
  path: string,
  fallbackMessage: string,
  init?: RequestInit
) {
  const response = await fetch(path, {
    cache: "no-store",
    ...init,
  })
  const result = (await response.json()) as BookingResponse

  if (!response.ok) {
    throw new Error(result.error ?? fallbackMessage)
  }

  return result
}

export async function fetchCustomerBookings() {
  const result = await requestCustomerBookings(
    "/api/customer/bookings",
    "Could not load your bookings"
  )

  if (!Array.isArray(result.bookings)) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.bookings
}

export async function fetchCustomerBooking(
  bookingId: string,
  signal?: AbortSignal
) {
  const result = await requestCustomerBookings(
    `/api/customer/bookings/${encodeURIComponent(bookingId)}`,
    "Could not load this booking",
    { signal }
  )

  if (!result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.booking
}

export async function createCustomerBooking(input: {
  packageId: string
  eventDate: string
  guestCount: number
  eventLocation: string
  notes: string
}) {
  const result = await requestCustomerBookings(
    "/api/customer/bookings",
    "Could not create your booking",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }
  )

  if (!result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.booking
}

export async function requestCustomerBookingPayment(
  bookingId: string,
  method: BookingPaymentMethod,
  manualDetails?: ManualPaymentDetails
) {
  const result = await requestCustomerBookings(
    `/api/customer/bookings/${encodeURIComponent(bookingId)}/payment`,
    "Could not start payment",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        method,
        ...(method === "manual" && manualDetails ? { manualDetails } : {}),
      }),
    }
  )

  if (method === "manual" && !result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  if (method !== "manual" && !result.checkoutUrl) {
    throw new Error("The payment service did not return a checkout URL")
  }

  return result
}

export async function verifyCustomerStripePayment(
  bookingId: string,
  sessionId?: string
) {
  const result = await requestCustomerBookings(
    `/api/customer/bookings/${encodeURIComponent(bookingId)}/payment/verify`,
    "Could not verify Stripe payment",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(sessionId ? { sessionId } : {}),
    }
  )

  if (!result.booking || typeof result.paymentConfirmed !== "boolean") {
    throw new Error("The payment service returned an invalid response")
  }

  return {
    booking: result.booking,
    paymentConfirmed: result.paymentConfirmed,
  }
}

export async function cancelCustomerBooking(
  bookingId: string,
  reason?: string
) {
  const result = await requestCustomerBookings(
    `/api/customer/bookings/${encodeURIComponent(bookingId)}/cancel`,
    "Could not cancel this booking",
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(reason?.trim() ? { reason: reason.trim() } : {}),
    }
  )

  if (!result.booking) {
    throw new Error("The booking service returned an invalid response")
  }

  return result.booking
}
