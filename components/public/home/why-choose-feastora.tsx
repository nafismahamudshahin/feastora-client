import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CircleDollarSign,
  ShieldCheck,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

const reasons: {
  number: string
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    number: "01",
    title: "Verified Catering Partners",
    description:
      "Every catering partner is reviewed and managed by our platform team for consistent service and quality.",
    icon: BadgeCheck,
  },
  {
    number: "02",
    title: "Flexible Catering Packages",
    description:
      "Compare curated menus across weddings, birthdays, corporate events, outdoor feasts, and family gatherings.",
    icon: UtensilsCrossed,
  },
  {
    number: "03",
    title: "Transparent Pricing",
    description:
      "Every package lists a clear fixed price per person and minimum guest count—calculated automatically with no hidden fees.",
    icon: CircleDollarSign,
  },
  {
    number: "04",
    title: "Easy Booking Management",
    description:
      "Submit event details once and track every milestone from request confirmation through delivery in your dashboard.",
    icon: CalendarDays,
  },
  {
    number: "05",
    title: "Secure Online Payments",
    description:
      "Pay in full only after your event is complete through verified Stripe and SSLCommerz checkout.",
    icon: ShieldCheck,
  },
]

export function WhyChooseFeastora() {
  return (
    <section
      aria-labelledby="why-choose-feastora-title"
      className="relative isolate overflow-hidden bg-[var(--feastora-ink)] py-20 text-[var(--feastora-white)] sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-36 size-[32rem] rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.16)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(91,153,114,0.16)_0%,transparent_70%)]"
      />

      <div className="relative mx-auto grid w-full max-w-[1640px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch lg:gap-10 lg:px-14">
        <div className="relative isolate flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[30px] bg-[var(--feastora-accent)] p-7 text-[var(--feastora-ink)] sm:min-h-[470px] sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-28 z-0 size-80 rounded-full border-[34px] border-white/15"
          />
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--feastora-ink)]/15 bg-[var(--feastora-ink)]/[0.06] px-3.5 py-2 text-[10px] font-bold tracking-[0.16em] uppercase">
              <span className="size-1.5 rounded-full bg-[var(--feastora-ink)]" />
              The Feastora difference
            </p>
            <h2
              id="why-choose-feastora-title"
              className="mt-8 max-w-xl font-serif text-4xl leading-[1.05] font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl"
            >
              Your gathering deserves{" "}
              <span className="text-[var(--feastora-accent-tint)] italic">
                great food.
              </span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-[var(--feastora-ink)]/80 sm:text-base">
              Verified partners, fixed transparent pricing, organized booking
              tracking, and pay-after-event security—all in one place.
            </p>
          </div>
          <Link
            href="/packages"
            className="group relative z-10 mt-9 inline-flex h-12 w-fit items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#234332] focus-visible:ring-4 focus-visible:ring-white/50 focus-visible:outline-none"
          >
            Find your catering
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid content-center gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:gap-3.5">
          {reasons.map(({ number, title, description, icon: Icon }) => (
            <article
              key={number}
              className="group flex items-start gap-4 rounded-[22px] border border-white/10 bg-white/[0.045] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[var(--feastora-accent)]/40 hover:bg-white/[0.075]"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--feastora-accent)]/12 text-[var(--feastora-accent)] transition-colors group-hover:bg-[var(--feastora-accent)] group-hover:text-[var(--feastora-ink)]">
                <Icon className="size-5" strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-lg font-semibold text-[var(--feastora-white)] sm:text-xl">
                    {title}
                  </h3>
                  <span className="font-serif text-sm text-white/35">
                    {number}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-[var(--feastora-white)]/65">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
