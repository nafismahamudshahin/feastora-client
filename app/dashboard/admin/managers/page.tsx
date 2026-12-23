"use client"

import { UserCog } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminManagersPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Managers"
      description="Review catering managers, their packages, and platform access."
      panelTitle="Manager directory"
      panelDescription="Accounts with manager privileges across Feastora."
      emptyTitle="Manager directory coming soon"
      emptyDescription="Manager accounts and activity will appear here once admin reporting is connected."
      icon={UserCog}
    />
  )
}
