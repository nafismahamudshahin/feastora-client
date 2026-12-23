"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { CompanyReviewProvider } from "@/components/customer/company-review"
import {
  DashboardShell,
  type DashboardRole,
} from "@/components/shared/dashboard/dashboard-shell"
import { authClient } from "@/lib/shared/auth-client"

function resolveRole(role: string | null | undefined): DashboardRole {
  if (role === "manager" || role === "admin") {
    return role
  }

  return "customer"
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const role = resolveRole(user?.role)
  const currentSection = pathname.split("/")[2]
  const shouldRedirectToRole =
    Boolean(user) &&
    (pathname === "/dashboard" ||
      (currentSection !== "profile" && currentSection !== role))

  useEffect(() => {
    if (isPending) {
      return
    }

    if (!user) {
      router.replace("/login")
      return
    }

    if (shouldRedirectToRole) {
      router.replace(`/dashboard/${role}`)
    }
  }, [isPending, role, router, shouldRedirectToRole, user])

  if (isPending || !user || shouldRedirectToRole) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-[var(--feastora-paper)] text-sm text-[var(--feastora-muted)]"
      >
        <span className="flex items-center gap-2">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Loading your dashboard...
        </span>
      </main>
    )
  }

  return (
    <CompanyReviewProvider userId={user.id} enabled={role === "customer"}>
      <DashboardShell role={role} user={user}>
        {children}
      </DashboardShell>
    </CompanyReviewProvider>
  )
}
