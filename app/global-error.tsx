"use client"

import Link from "next/link"
import { AlertTriangle, RefreshCw } from "lucide-react"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#101827] px-5 py-16 font-sans text-[#f6f8fb]">
        <main className="w-full max-w-lg rounded-[28px] border border-white/15 bg-[#17263a] p-8 text-center shadow-2xl sm:p-10">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#ff6b57]/15 text-[#ffb09f]">
            <AlertTriangle className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold">
            Feastora encountered a problem
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/70">
            Please try again or return to the homepage.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#ff6b57] px-6 text-sm font-bold text-[#101827]"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Reload
            </button>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-sm font-semibold text-white"
            >
              Return home
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
