"use client"

import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  EmptyState,
  PageIntro,
  Panel,
} from "@/components/shared/dashboard/dashboard-primitives"

export function AdminSectionPage({
  eyebrow,
  title,
  description,
  panelTitle,
  panelDescription,
  emptyTitle,
  emptyDescription,
  icon,
}: {
  eyebrow: string
  title: string
  description: string
  panelTitle: string
  panelDescription: string
  emptyTitle: string
  emptyDescription: string
  icon: LucideIcon
}) {
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={
          <Link
            href="/dashboard/admin"
            className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white/80 transition hover:border-white/30 hover:bg-white/10 hover:text-white sm:self-auto"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to overview
          </Link>
        }
      />
      <Panel title={panelTitle} description={panelDescription} icon={icon}>
        <EmptyState title={emptyTitle} description={emptyDescription} icon={icon} />
      </Panel>
    </div>
  )
}
