"use client"

import Link from "next/link"
import { ArrowRight, CalendarDays, ClipboardList, Store } from "lucide-react"

import { buttonVariants } from "@/components/shared/ui/button"
import {
  EmptyState,
  PageIntro,
  Panel,
  PlaceholderStat,
} from "@/components/shared/dashboard/dashboard-primitives"
import { cn } from "@/lib/shared/utils"

export function ManagerDashboardPage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="MANAGER WORKSPACE"
        title="Your service operations, in one place."
        description="Prepare for incoming requests and keep your Feastora business profile ready for customers."
        action={
          <Link
            href="/dashboard/profile"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 shrink-0 gap-2 rounded-full border-white/25 bg-white/[0.06] px-5 text-white hover:bg-white/10 hover:text-white"
            )}
          >
            Business profile
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <PlaceholderStat label="New requests" icon={ClipboardList} />
        <PlaceholderStat label="Upcoming events" icon={CalendarDays} />
        <PlaceholderStat label="Service listings" icon={Store} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel
          title="Request inbox"
          description="New event inquiries will be organized here."
          icon={ClipboardList}
        >
          <EmptyState
            title="No requests to review"
            description="Request data will appear when manager booking tools are connected."
            icon={ClipboardList}
          />
        </Panel>
        <Panel
          title="Get your workspace ready"
          description="Make sure customers can recognize and contact your business."
          icon={Store}
        >
          <div className="rounded-xl bg-[var(--feastora-paper)] p-4">
            <p className="text-sm font-semibold text-[var(--feastora-ink)]">
              Review your profile details
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--feastora-muted)]">
              Add your location, phone number, and a short introduction.
            </p>
            <Link
              href="/dashboard/profile"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
            >
              Update profile
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  )
}
