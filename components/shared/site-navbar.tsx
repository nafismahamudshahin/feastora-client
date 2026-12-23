"use client"

import { useEffect, useRef, useState } from "react"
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
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/shared/ui/button"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { authClient } from "@/lib/shared/auth-client"
import { cn } from "@/lib/shared/utils"

const navigation = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
]

type SiteNavbarProps = {
  onMenuOpenChange?: (isOpen: boolean) => void
}

export function SiteNavbar({ onMenuOpenChange }: SiteNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const profileButtonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const router = useRouter()
  const prefersReducedMotion = useReducedMotion()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  function toggleMenu() {
    const nextOpen = !menuOpen
    setMenuOpen(nextOpen)
    onMenuOpenChange?.(nextOpen)
  }

  function closeMenu() {
    setMenuOpen(false)
    onMenuOpenChange?.(false)
  }

  function closeProfileMenu() {
    setProfileOpen(false)
  }

  useEffect(() => {
    if (!profileOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !profileMenuRef.current?.contains(event.target)
      ) {
        setProfileOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false)
        profileButtonRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [profileOpen])

  function getMotionDuration(duration: number) {
    return prefersReducedMotion ? 0 : duration
  }

  async function handleSignOut() {
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error(error.message ?? "We could not sign you out. Try again.")
        return
      }

      closeProfileMenu()
      closeMenu()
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

  const displayName = user?.name?.trim() || user?.email || "Feastora account"
  const avatarInitial = displayName.charAt(0).toUpperCase()

  return (
    <motion.header
      initial={prefersReducedMotion ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: getMotionDuration(0.45),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="absolute inset-x-0 top-0 z-30 mx-auto grid w-full max-w-[1640px] grid-cols-[1fr_auto] items-center px-5 py-5 text-[var(--feastora-white)] sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-14 lg:py-6"
    >
      <Link
        href="/"
        className="flex w-fit items-center gap-3"
        aria-label="Feastora home"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-ink)]">
          <Utensils className="size-6" strokeWidth={2.5} />
        </span>
        <span className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Feastora
        </span>
      </Link>

      <motion.nav
        aria-label="Main navigation"
        className="hidden items-center gap-8 lg:flex xl:gap-11"
        initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: getMotionDuration(0.4),
          delay: getMotionDuration(0.08),
        }}
      >
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`))

          return (
            <Link
              key={item.label}
              href={item.href}
              className="relative py-2 text-[15px] font-medium text-[var(--feastora-paper-soft)]/90 transition-colors hover:text-[var(--feastora-accent)] xl:text-base"
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
              {isActive && (
                <motion.span
                  layoutId="navbar-active-link"
                  className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--feastora-accent)]"
                  transition={{
                    duration: getMotionDuration(0.25),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              )}
            </Link>
          )
        })}
      </motion.nav>

      <div className="flex items-center gap-2 justify-self-end lg:gap-7">
        {!isPending &&
          (user ? (
            <div ref={profileMenuRef} className="relative">
              <button
                ref={profileButtonRef}
                type="button"
                aria-label={`Open ${displayName}'s account menu`}
                aria-haspopup="true"
                aria-expanded={profileOpen}
                aria-controls="profile-menu"
                onClick={() => setProfileOpen((open) => !open)}
                className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] py-1.5 pr-2.5 pl-1.5 transition hover:border-[var(--feastora-accent)]/60 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--feastora-accent)] focus-visible:outline-none"
              >
                <ProfileAvatar
                  imageUrl={user.image}
                  initial={avatarInitial}
                  className="size-9 text-sm font-bold"
                />
                <span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">
                  {displayName}
                </span>
                <ChevronDown
                  className={cn(
                    "hidden size-4 text-white/65 transition-transform sm:block",
                    profileOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    id="profile-menu"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -5, scale: 0.98 }
                    }
                    transition={{ duration: getMotionDuration(0.18) }}
                    className="absolute top-[calc(100%+0.75rem)] right-0 z-50 w-72 origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-[var(--feastora-deep)]/95 p-2 text-[var(--feastora-white)] shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl"
                  >
                    <div className="border-b border-white/10 px-3 py-3">
                      <p className="truncate text-sm font-semibold">
                        {displayName}
                      </p>
                      <p className="mt-1 truncate text-xs text-white/55">
                        {user.email}
                      </p>
                    </div>
                    <div className="space-y-1 py-2">
                      <Link
                        href="/dashboard"
                        onClick={closeProfileMenu}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <LayoutDashboard className="size-4 text-[var(--feastora-accent)]" />
                        Dashboard
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        onClick={closeProfileMenu}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <UserRound className="size-4 text-[var(--feastora-accent)]" />
                        Profile
                      </Link>
                    </div>
                    <div className="border-t border-white/10 pt-2">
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
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-7 lg:flex">
              <Link
                href="/login"
                className="font-medium transition-colors hover:text-[var(--feastora-accent)]"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 rounded-full bg-[var(--feastora-accent)] px-8 text-base font-semibold text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)]"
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
          className="justify-self-end hover:bg-white/10 hover:text-white lg:hidden"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={toggleMenu}
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={menuOpen ? "close" : "menu"}
              initial={
                prefersReducedMotion ? false : { opacity: 0, rotate: -70 }
              }
              animate={{ opacity: 1, rotate: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotate: 70 }
              }
              transition={{ duration: getMotionDuration(0.16) }}
              className="flex"
            >
              {menuOpen ? <X /> : <Menu />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -10, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.98 }
            }
            transition={{ duration: getMotionDuration(0.2) }}
            className="absolute top-full right-5 left-5 flex origin-top flex-col gap-1 overflow-hidden rounded-2xl border border-white/15 bg-[#17201a]/95 p-4 text-[var(--feastora-white)] shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:right-8 sm:left-8 lg:hidden"
          >
            {navigation.map((item) => (
              <motion.div
                key={item.label}
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: getMotionDuration(0.18),
                  delay: getMotionDuration(0.035),
                }}
              >
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  className="block rounded-xl px-4 py-3 text-sm font-medium text-[var(--feastora-paper-soft)] transition-colors hover:bg-white/10"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
            {!isPending && !user && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: getMotionDuration(0.2),
                  delay: getMotionDuration(0.12),
                }}
                className="mt-2 grid grid-cols-2 gap-3 border-t border-white/10 pt-4"
              >
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-full border-white/30 bg-transparent text-[var(--feastora-white)] hover:bg-white/10 hover:text-white"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)]"
                  )}
                >
                  Register
                </Link>
              </motion.div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
