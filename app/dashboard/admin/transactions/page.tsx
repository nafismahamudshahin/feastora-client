"use client"

import { CreditCard } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminTransactionsPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Transactions"
      description="Follow payments and payouts across the platform."
      panelTitle="Transaction history"
      panelDescription="Payment activity from Stripe and SSLCommerz."
      emptyTitle="Transactions coming soon"
      emptyDescription="Transactions will appear here once admin reporting is connected."
      icon={CreditCard}
    />
  )
}
