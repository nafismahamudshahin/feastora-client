"use client"

import { UsersRound } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminCustomersPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Customers"
      description="Keep track of guests, their bookings, and saved packages."
      panelTitle="Customer directory"
      panelDescription="Everyone celebrating with Feastora."
      emptyTitle="Customer directory coming soon"
      emptyDescription="Customer accounts and activity will appear here once admin reporting is connected."
      icon={UsersRound}
    />
  )
}
