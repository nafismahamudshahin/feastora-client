"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  Tags,
  UserCog,
  UsersRound,
  Utensils,
  X,
  UserRound,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { toast } from "sonner"

import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { Button, buttonVariants } from "@/components/shared/ui/button"
import { authClient } from "@/lib/shared/auth-client"
import { cn } from "@/lib/shared/utils"

export type DashboardRole = "customer" | "manager" | "admin"

export type DashboardUser = {
  name: string
  email: string
  image?: string | null
  phoneNumber?: string | null
  location?: string | null
  bio?: string | null
}

type DashboardShellProps = {
  children: React.ReactNode
  role: DashboardRole
  user: DashboardUser
}

type NavigationItem = {
  label: string
  href?: string
  icon: LucideIcon
}

const roleDetails: Record<
  DashboardRole,
  { label: string; description: string; navigation: NavigationItem[] }
> = {
  customer: {
    label: "Customer space",
    description: "Plan something delicious",
    navigation: [
      { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
      {
        label: "Explore packages",
        href: "/dashboard/customer/packages",
        icon: Store,
      },
      {
        label: "Saved packages",
        href: "/dashboard/customer/saved-packages",
        icon: Heart,
      },
      {
        label: "My bookings",
        href: "/dashboard/customer/bookings",
        icon: CalendarDays,
      },
      {
        label: "Payments",
        href: "/dashboard/customer/payments",
        icon: CreditCard,
      },
      { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
    ],
  },
  manager: {
    label: "Manager workspace",
    description: "Your catering operations",
    navigation: [
      { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
      {
        label: "Packages",
        href: "/dashboard/manager/packages",
        icon: Store,
      },
      {
        label: "Booking requests",
        href: "/dashboard/manager/bookings",
        icon: ClipboardList,
      },
      {
        label: "Events",
        href: "/dashboard/manager/events",
        icon: CalendarDays,
      },
      {
        label: "Payments",
        href: "/dashboard/manager/payments",
        icon: CreditCard,
      },
      {
        label: "My profile",
        href: "/dashboard/manager/profile",
        icon: UserRound,
      },
    ],
  },
  admin: {
    label: "Admin console",
    description: "Feastora platform",
    navigation: [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Managers", href: "/dashboard/admin/managers", icon: UserCog },
      { label: "Customers", href: "/dashboard/admin/customers", icon: UsersRound },
      { label: "Packages", href: "/dashboard/admin/packages", icon: Store },
      { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
      { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarDays },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    ],
  },
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--feastora-accent)]"
      aria-label="Feastora home"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--feastora-accent)] text-[var(--feastora-night)]">
        <Utensils className="size-5" aria-hidden="true" />
      </span>
      <span
        className={cn(
          "font-serif text-2xl font-semibold tracking-tight text-white",
          collapsed && "lg:hidden"
        )}
      >
        Feastora
      </span>
    </Link>
  )
}

function SidebarNavigation({
  role,
  collapsed,
  onNavigate,
}: {
  role: DashboardRole
  collapsed: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const prefersReducedMotion = useReducedMotion()
  const items = roleDetails[role].navigation
  const activeHref = items
    .filter((item): item is NavigationItem & { href: string } =>
      Boolean(
        item.href &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`))
      )
    )
    .sort((first, second) => second.href.length - first.href.length)[0]?.href

  return (
    <nav aria-label="Dashboard navigation" className="space-y-1.5">
      {items.map(({ label, href, icon: Icon }) => {
        const isActive = href !== undefined && href === activeHref
        const isDisabled = !href

        const className = cn(
          "group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition-colors",
          collapsed && "lg:justify-center lg:px-0",
          isActive
            ? "bg-white/10 text-white shadow-sm"
            : isDisabled
              ? "cursor-not-allowed text-white/35"
              : "text-white/60 hover:bg-white/[0.06] hover:text-white"
        )

        const content = (
          <>
            {isActive && (
              <motion.span
                layoutId={
                  prefersReducedMotion
                    ? undefined
                    : "dashboard-active-navigation"
                }
                className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--feastora-accent)] shadow-[0_0_16px_rgba(255,107,87,0.65)]"
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
              />
            )}
            <Icon
              className={cn(
                "size-[18px] shrink-0 transition-colors",
                isActive
                  ? "text-[var(--feastora-accent)]"
                  : isDisabled
                    ? "text-white/20"
                    : "text-white/40 group-hover:text-white/80"
              )}
              aria-hidden="true"
            />
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, x: -5 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.16,
                  }}
                  className="flex-1"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
            {isActive && !collapsed && (
              <ChevronRight className="size-4 text-white/40" />
            )}
            {isDisabled && !collapsed && (
              <span className="text-[9px] font-semibold tracking-wide text-white/30 uppercase">
                Soon
              </span>
            )}
          </>
        )

        if (!href) {
          return (
            <motion.div
              key={label}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={undefined}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            >
              <div
                aria-disabled="true"
                title={collapsed ? `${label} — coming soon` : "Coming soon"}
                className={className}
              >
                {content}
              </div>
            </motion.div>
          )
        }

        return (
          <motion.div
            key={label}
            initial={prefersReducedMotion ? false : { opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={prefersReducedMotion ? undefined : { x: 3 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          >
            <Link
              href={href}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={className}
            >
              {content}
            </Link>
          </motion.div>
        )
      })}
    </nav>
  )
}

function SidebarContent({
  role,
  user,
  collapsed = false,
  onNavigate,
  onSignOut,
  isSigningOut,
}: {
  role: DashboardRole
  user: DashboardUser
  collapsed?: boolean
  onNavigate?: () => void
  onSignOut: () => void
  isSigningOut: boolean
}) {
  const details = roleDetails[role]
  const displayName = user.name.trim() || user.email
  const initial = displayName.charAt(0).toUpperCase() || "F"

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "border-b border-white/[0.08] px-6 py-6",
          collapsed && "lg:px-4"
        )}
      >
        <Brand collapsed={collapsed} />
        <div className={cn("mt-7", collapsed && "lg:hidden")}>
          <p className="text-[10px] font-bold tracking-[0.18em] text-white/35 uppercase">
            Workspace
          </p>
          <p className="mt-2 text-sm font-semibold text-white">
            {details.label}
          </p>
          <p className="mt-1 text-xs text-white/45">{details.description}</p>
        </div>
      </div>

      <div className={cn("flex-1 px-4 py-6", collapsed && "lg:px-2")}>
        <p
          className={cn(
            "mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-white/30 uppercase",
            collapsed && "lg:hidden"
          )}
        >
          Menu
        </p>
        <SidebarNavigation
          role={role}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </div>

      <div
        className={cn(
          "border-t border-white/[0.08] p-4",
          collapsed && "lg:p-3"
        )}
      >
        <Link
          href={
            role === "admin"
              ? "/dashboard/profile"
              : `/dashboard/${role}/profile`
          }
          onClick={onNavigate}
          title={collapsed ? displayName : undefined}
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.07]",
            collapsed && "lg:justify-center lg:px-0"
          )}
        >
          <ProfileAvatar
            imageUrl={user.image}
            initial={initial}
            className="size-9 text-xs"
          />
          <span className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
            <span className="block truncate text-xs font-semibold text-white/90">
              {displayName}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-white/40 capitalize">
              {role}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          disabled={isSigningOut}
          title={collapsed ? "Sign out" : undefined}
          className={cn(
            "mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
            collapsed && "lg:justify-center lg:px-0"
          )}
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span className={cn(collapsed && "lg:hidden")}>
            {isSigningOut ? "Signing out..." : "Sign out"}
          </span>
        </button>
      </div>
    </div>
  )
}

export function DashboardShell({ children, role, user }: DashboardShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const displayName = user.name.trim() || user.email
  const initial = displayName.charAt(0).toUpperCase() || "F"

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error(error.message ?? "We could not sign you out. Try again.")
        return
      }

      toast.success("You have been signed out.")
      router.replace("/")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "We could not sign you out. Try again."
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,rgba(59,203,181,0.07),transparent_35%),var(--feastora-paper)] text-[var(--feastora-ink)]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-white/[0.06] bg-[linear-gradient(180deg,#17263a_0%,#101827_100%)] shadow-[12px_0_40px_rgba(16,24,39,0.06)] transition-[width] duration-300 motion-reduce:transition-none lg:block",
          sidebarCollapsed ? "w-[88px]" : "w-[272px]"
        )}
      >
        <SidebarContent
          role={role}
          user={user}
          collapsed={sidebarCollapsed}
          onSignOut={handleSignOut}
          isSigningOut={isSigningOut}
        />
      </aside>

      <div
        className={cn(
          "min-h-screen transition-[padding] duration-300 motion-reduce:transition-none",
          sidebarCollapsed ? "lg:pl-[88px]" : "lg:pl-[272px]"
        )}
      >
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[linear-gradient(110deg,#17263a_0%,#101827_100%)] shadow-[0_8px_28px_rgba(16,24,39,0.12)] backdrop-blur-2xl">
          <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="hidden size-9 rounded-xl border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/[0.1] hover:text-white lg:inline-flex"
                aria-label={
                  sidebarCollapsed
                    ? "Expand dashboard menu"
                    : "Collapse dashboard menu"
                }
                aria-expanded={!sidebarCollapsed}
                onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
              >
                {sidebarCollapsed ? (
                  <ChevronRight aria-hidden="true" />
                ) : (
                  <ChevronLeft aria-hidden="true" />
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-10 rounded-xl border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/[0.1] hover:text-white lg:hidden"
                aria-label={
                  mobileMenuOpen
                    ? "Close dashboard menu"
                    : "Open dashboard menu"
                }
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((open) => !open)}
              >
                {mobileMenuOpen ? (
                  <X aria-hidden="true" />
                ) : (
                  <Menu aria-hidden="true" />
                )}
              </Button>
              <div className="min-w-0 lg:hidden">
                <p className="truncate text-sm font-bold text-white">
                  Feastora
                </p>
                <p className="truncate text-[11px] text-white/55">
                  {roleDetails[role].label}
                </p>
              </div>
              <div className="hidden min-w-0 lg:block">
                <p className="truncate text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-accent-bright)] uppercase">
                  {roleDetails[role].label}
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-white/95">
                  Welcome back, {displayName}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden text-white/60 hover:bg-white/[0.08] hover:text-white sm:inline-flex"
                )}
              >
                View website
              </Link>
              <Link
                href={
                  role === "admin"
                    ? "/dashboard/profile"
                    : `/dashboard/${role}/profile`
                }
                className="flex items-center gap-2.5 rounded-full border border-transparent py-1 pr-2 pl-1 transition hover:border-white/15 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-[var(--feastora-accent)] focus-visible:outline-none"
                aria-label={`Open ${displayName}'s profile`}
              >
                <ProfileAvatar
                  imageUrl={user.image}
                  initial={initial}
                  className="size-9 text-xs"
                />
                <span className="hidden max-w-36 truncate text-sm font-semibold text-white/90 md:inline">
                  {displayName}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
          <motion.div
            key={pathname}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-50 bg-[var(--feastora-night)]/55 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard menu"
              className="absolute inset-y-0 left-0 w-[min(84vw,320px)] bg-[var(--feastora-night)] shadow-2xl"
              initial={prefersReducedMotion ? false : { x: -24 }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: -24 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={(event) => event.stopPropagation()}
            >
              <SidebarContent
                role={role}
                user={user}
                onNavigate={() => setMobileMenuOpen(false)}
                onSignOut={() => {
                  setMobileMenuOpen(false)
                  void handleSignOut()
                }}
                isSigningOut={isSigningOut}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
