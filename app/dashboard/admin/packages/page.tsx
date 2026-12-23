"use client"

import { Store } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminPackagesPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Packages"
      description="Moderate catering packages across the entire marketplace."
      panelTitle="All packages"
      panelDescription="Every published catering package on Feastora."
      emptyTitle="Package moderation coming soon"
      emptyDescription="Marketplace packages will appear here once admin reporting is connected."
      icon={Store}
    />
  )
}
