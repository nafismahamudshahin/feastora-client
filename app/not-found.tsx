import Link from "next/link"
import { ArrowLeft, Compass, UtensilsCrossed } from "lucide-react"

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(125deg,#101827_0%,#17263a_58%,#1e334a_100%)] px-5 py-28 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[12%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.24),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-[8%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.18),transparent_68%)]"
      />

      <div className="w-full max-w-xl rounded-[30px] border border-white/12 bg-white/[0.04] p-8 text-center shadow-[0_28px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[var(--feastora-accent)]/15 text-[var(--feastora-accent-bright)] ring-1 ring-[var(--feastora-accent)]/30">
          <UtensilsCrossed className="size-8" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-bold tracking-[0.22em] text-[var(--feastora-accent-bright)] uppercase">
          Error 404
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
          This plate isn’t on our menu.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/65 sm:text-base">
          The page you’re looking for may have moved, been hidden, or no longer
          exists.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-bold text-[var(--feastora-night)] shadow-[0_10px_28px_rgba(255,107,87,0.3)] transition hover:bg-[var(--feastora-accent-hover)]"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Return home
          </Link>
          <Link
            href="/packages"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-6 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/[0.12]"
          >
            <Compass className="size-4" aria-hidden="true" />
            Explore packages
          </Link>
        </div>
      </div>
    </main>
  )
}
