import { CustomerBookingDetailsPage } from "@/components/customer/customer-booking-details-page"

export default async function CustomerBookingDetailsRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <CustomerBookingDetailsPage key={id} bookingId={id} />
}
