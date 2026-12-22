"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { BadgeCheck, UserRound } from "lucide-react"

import { authClient } from "@/lib/auth-client"

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  useEffect(() => {
    if (!isPending && !user) router.replace("/login")
  }, [isPending, router, user])

  if (isPending || !user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-[#101c16] px-5 pt-24 text-sm text-[#fbf4e8]/75"
      >
        Loading your profile...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#101c16] px-5 pt-36 pb-24 text-[#fbf4e8]">
      <section className="mx-auto max-w-3xl">
        <p className="text-xs font-bold tracking-[0.18em] text-[#f3a935] uppercase">
          Your account
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
          Your profile
        </h1>
        <div className="mt-8 rounded-3xl border border-white/10 bg-[#17251d] p-7 shadow-2xl sm:p-10">
          <div className="flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#f3a935] font-serif text-3xl font-semibold text-[#14271e]">
              {user.name.trim().charAt(0).toUpperCase() || "F"}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-serif text-2xl font-semibold">
                {user.name}
              </h2>
              <p className="mt-1 truncate text-sm text-white/60">
                {user.email}
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs font-semibold tracking-wide text-white/45 uppercase">
                Name
              </p>
              <p className="mt-2 text-sm font-medium">{user.name}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs font-semibold tracking-wide text-white/45 uppercase">
                Email
              </p>
              <p className="mt-2 text-sm font-medium break-all">{user.email}</p>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/65">
            {user.emailVerified ? (
              <BadgeCheck className="size-5 text-emerald-300" />
            ) : (
              <UserRound className="size-5 text-[#f3a935]" />
            )}
            {user.emailVerified
              ? "Your email address is verified."
              : "Your email address has not been verified yet."}
          </div>
        </div>
      </section>
    </main>
  )
}
