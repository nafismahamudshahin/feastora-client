"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, Utensils, X } from "lucide-react"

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
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const displayName = user?.name?.trim() || user?.email || "Feastora account"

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
            <span className="hidden max-w-36 truncate text-sm font-semibold lg:inline">
              {displayName}
            </span>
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
