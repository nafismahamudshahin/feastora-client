import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export function PartnerCta() {
  return (
    <section
      aria-labelledby="partner-cta-title"
      className="bg-[#fbf6ec] pb-20 sm:pb-28"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        <div className="relative flex w-full flex-col gap-8 overflow-hidden rounded-[30px] bg-[var(--feastora-accent)] px-6 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:px-14 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-20 size-72 rounded-full border-[40px] border-white/10"
          />
          <div className="relative max-w-3xl">
            <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-ink-soft)]/75 uppercase">
              For catering businesses
            </p>
            <h2
              id="partner-cta-title"
              className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-accent-tint)] sm:text-4xl lg:text-5xl"
            >
              Run a catering business? Fill your calendar.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-[#30250f]/85 sm:text-base sm:leading-7">
              List fixed-price packages, accept the events you want, and get
              paid in full after you deliver.
            </p>
          </div>
          <Link
            href="/signup"
            className="group relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#234332] focus-visible:ring-4 focus-visible:ring-white/50 focus-visible:outline-none sm:h-14 sm:px-8 sm:text-base"
          >
            Become a Catering Partner
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
