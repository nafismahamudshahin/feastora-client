"use client"

import {
  Activity,
  ChartNoAxesCombined,
  ShieldCheck,
  Store,
  UsersRound,
} from "lucide-react"

import {
  EmptyState,
  PageIntro,
  Panel,
  PlaceholderStat,
} from "@/components/shared/dashboard/dashboard-primitives"

export function AdminDashboardPage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="ADMIN CONSOLE"
        title="A focused view of Feastora."
        description="Manage the marketplace experience and review platform activity from one workspace."
        action={
          <span className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white/75 sm:self-auto">
            <span className="size-1.5 rounded-full bg-[var(--feastora-mint)]" />
            Admin access
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <PlaceholderStat label="Customers" icon={UsersRound} />
        <PlaceholderStat label="Marketplace activity" icon={Activity} />
        <PlaceholderStat label="Platform reports" icon={ChartNoAxesCombined} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel
          title="Platform activity"
          description="Recent platform events and important changes."
          icon={Activity}
        >
          <EmptyState
            title="Activity feed is ready"
            description="Platform events will appear here when admin reporting is connected."
            icon={Activity}
          />
        </Panel>
        <Panel
          title="Administration"
          description="Platform management tools for your team."
          icon={ShieldCheck}
        >
          <div className="space-y-2">
            {[
              { label: "User access", icon: UsersRound },
              { label: "Marketplace review", icon: Store },
              { label: "Platform reports", icon: ChartNoAxesCombined },
            ].map(({ label, icon: Icon }) => (
              <div
                key={label}
                aria-disabled="true"
                className="flex items-center gap-3 rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3.5 py-3"
              >
                <Icon
                  className="size-4 text-[var(--feastora-muted)]"
                  aria-hidden="true"
                />
                <span className="flex-1 text-sm font-medium text-[var(--feastora-ink-soft)]">
                  {label}
                </span>
                <span className="text-[9px] font-semibold tracking-wide text-[var(--feastora-muted)] uppercase">
                  Soon
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
