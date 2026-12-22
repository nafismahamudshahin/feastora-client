"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  Utensils,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const navigation = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export function SiteNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const displayName = user?.name?.trim() || user?.email || "Feastora account"

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error(error.message ?? "We could not sign you out. Try again.")
        return
      }

      setProfileOpen(false)
      setMenuOpen(false)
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
    <header className="absolute inset-x-0 top-0 z-30 mx-auto grid w-full max-w-[1640px] grid-cols-[1fr_auto] items-center px-5 py-5 text-[#fbf4e8] sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-14 lg:py-6">
      <Link
        href="/"
        className="flex w-fit items-center gap-3"
        aria-label="Feastora home"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-[#f3a935] text-[#122019]">
          <Utensils className="size-6" strokeWidth={2.5} />
        </span>
        <span className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Feastora
        </span>
      </Link>

      <nav
        aria-label="Main navigation"
        className="hidden items-center gap-8 lg:flex xl:gap-11"
      >
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`))

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "py-2 text-[15px] font-medium transition-colors hover:text-[#f3a935] xl:text-base",
                isActive ? "text-[#f3a935]" : "text-[#f6f0e5]/90"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="flex items-center gap-3 justify-self-end">
        {!isPending &&
          (user ? (
            <div className="relative hidden lg:block">
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={profileOpen}
                aria-controls="profile-menu"
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm font-semibold transition hover:border-[#f3a935]/60 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#f3a935] focus-visible:outline-none"
              >
                {displayName}
                <ChevronDown
                  className={`size-4 text-white/65 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>
              {profileOpen && (
                <div
                  id="profile-menu"
                  className="absolute top-[calc(100%+0.75rem)] right-0 z-50 w-64 overflow-hidden rounded-2xl border border-white/10 bg-[#17251d] p-2 text-[#fbf4e8] shadow-[0_24px_70px_rgba(0,0,0,0.35)]"
                >
                  <div className="border-b border-white/10 px-3 py-3">
                    <p className="truncate text-sm font-semibold">
                      {displayName}
                    </p>
                    <p className="mt-1 truncate text-xs text-white/55">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/80 transition-colors hover:bg-white/10"
                  >
                    <LayoutDashboard className="size-4 text-[#f3a935]" />
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/80 transition-colors hover:bg-white/10"
                  >
                    <UserRound className="size-4 text-[#f3a935]" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#ffc4b9] transition-colors hover:bg-red-400/10 disabled:opacity-60"
                  >
                    <LogOut className="size-4" />
                    {isSigningOut ? "Signing out..." : "Log out"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-7 lg:flex">
              <Link
                href="/login"
                className="font-medium transition-colors hover:text-[#f3a935]"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-full bg-[#f3a935] px-8 text-base font-semibold text-[#142019] hover:bg-[#ffc056]"
                )}
              >
                Register
              </Link>
            </div>
          ))}
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          className="hover:bg-white/10 hover:text-white lg:hidden"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="absolute top-full right-5 left-5 flex flex-col gap-1 rounded-2xl border border-white/15 bg-[#17201a]/95 p-4 text-[#fbf4e8] shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:right-8 sm:left-8 lg:hidden"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-[#f6f0e5] transition-colors hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
          {!isPending && user && (
            <div className="mt-2 border-t border-white/10 pt-3">
              <p className="truncate px-4 py-2 text-sm font-semibold">
                {displayName}
              </p>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10"
              >
                <LayoutDashboard className="size-4 text-[#f3a935]" />
                Dashboard
              </Link>
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10"
              >
                <UserRound className="size-4 text-[#f3a935]" />
                Profile
              </Link>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-[#ffc4b9] hover:bg-red-400/10 disabled:opacity-60"
              >
                <LogOut className="size-4" />
                {isSigningOut ? "Signing out..." : "Log out"}
              </button>
            </div>
          )}
          {!isPending && !user && (
            <div className="mt-2 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-full border border-white/30 py-2.5 text-center text-sm font-semibold"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => setMenuOpen(false)}
                className="rounded-full bg-[#f3a935] py-2.5 text-center text-sm font-semibold text-[#142019]"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
