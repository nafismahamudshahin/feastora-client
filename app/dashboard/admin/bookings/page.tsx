"use client"

import { CalendarDays } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminBookingsPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Bookings"
      description="Monitor every event booking from request to completion."
      panelTitle="All bookings"
      panelDescription="Booking activity across Feastora."
      emptyTitle="Booking overview coming soon"
      emptyDescription="Bookings will appear here once admin reporting is connected."
      icon={CalendarDays}
    />
  )
}
