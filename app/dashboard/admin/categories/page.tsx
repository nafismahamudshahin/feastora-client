"use client"

import { Tags } from "lucide-react"

import { AdminSectionPage } from "@/components/admin/admin-section-page"

export default function AdminCategoriesPage() {
  return (
    <AdminSectionPage
      eyebrow="ADMIN CONSOLE"
      title="Categories"
      description="Organize the categories guests use to explore catering menus."
      panelTitle="Package categories"
      panelDescription="Categories used across the catalog."
      emptyTitle="Category management coming soon"
      emptyDescription="Catalog categories will appear here once admin reporting is connected."
      icon={Tags}
    />
  )
}
