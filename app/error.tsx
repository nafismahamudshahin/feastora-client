"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react"

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Feastora route error:", error)
  }, [error])

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(125deg,#101827_0%,#17263a_58%,#1e334a_100%)] px-5 py-28 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[15%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.24),transparent_68%)]"
      />
      <div className="w-full max-w-xl rounded-[30px] border border-white/12 bg-white/[0.04] p-8 text-center shadow-[0_28px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#ff6b57]/15 text-[var(--feastora-accent-bright)] ring-1 ring-[#ff6b57]/30">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-bold tracking-[0.22em] text-[var(--feastora-accent-bright)] uppercase">
          Something went wrong
        </p>
        <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          We hit an unexpected snag.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/65">
          An error interrupted this page. Try reloading the view or return to
          the homepage.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-[11px] text-white/40">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-bold text-[var(--feastora-night)] transition hover:bg-[var(--feastora-accent-hover)]"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-6 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/[0.12]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Return home
          </Link>
        </div>
      </div>
    </main>
  )
}
