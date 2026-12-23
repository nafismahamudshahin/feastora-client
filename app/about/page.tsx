import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Heart,
  PartyPopper,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

const values: {
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    title: "Gather around good food",
    description:
      "A shared meal can turn an event into a moment people remember.",
    icon: Heart,
  },
  {
    title: "Make choices clearer",
    description:
      "Explore menus and packages in one place as you plan the right fit.",
    icon: UtensilsCrossed,
  },
  {
    title: "Celebrate every occasion",
    description:
      "From a family get-together to a big day, every gathering deserves care.",
    icon: PartyPopper,
  },
]

export default function AboutPage() {
  return (
    <main className="bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[var(--feastora-night)] pt-36 pb-36 text-[var(--feastora-white)] sm:pt-40 sm:pb-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-56 right-[8%] size-[38rem] rounded-full bg-[var(--feastora-accent)]/10 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-64 -left-40 size-[34rem] rounded-full bg-[var(--feastora-mint)]/10 blur-[120px]"
        />
        <div className="relative mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-semibold tracking-[0.18em] text-[var(--feastora-accent)] uppercase sm:text-xs">
            <span className="size-1.5 rounded-full bg-[var(--feastora-accent)]" />
            A little about us
          </p>
          <h1 className="mt-6 max-w-4xl font-serif text-5xl leading-[1.02] font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            Bringing people together,{" "}
            <span className="text-[var(--feastora-accent)] italic">
              one feast at a time.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-[var(--feastora-white)]/70 sm:text-base sm:leading-8">
            Feastora makes it easier to discover catering for the moments that
            matter—from everyday gatherings to once-in-a-lifetime celebrations.
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-24 pb-20 sm:pb-24 lg:-mt-28">
        <div className="mx-auto grid w-full max-w-[1640px] overflow-hidden rounded-[30px] border border-[var(--feastora-border)] bg-[#fffdf8] px-5 shadow-[0_32px_90px_rgba(27,39,30,0.12)] sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-14">
          <div className="relative min-h-[320px] bg-[var(--feastora-ink)] sm:min-h-[440px]">
            <Image
              src="/images/hero/family.jpg"
              alt="Friends and family sharing a meal together"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[var(--feastora-night)]/70 via-transparent to-transparent"
            />
            <p className="absolute right-6 bottom-6 left-6 font-serif text-2xl text-white sm:right-9 sm:bottom-9 sm:left-9 sm:text-3xl">
              Good food makes room for everyone.
            </p>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14 xl:p-16">
            <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
              Our story
            </p>
            <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-4xl lg:text-5xl">
              Made for the moments that bring us together.
            </h2>
            <div className="mt-5 max-w-xl space-y-4 text-sm leading-7 text-[#667067] sm:text-base">
              <p>
                Planning an event is about more than choosing dishes. It’s
                bringing together people, tastes, and the details that make a
                gathering feel like yours.
              </p>
              <p>
                Feastora brings catering ideas and package details into one
                place, helping you explore your options and connect with
                caterers for your next occasion.
              </p>
            </div>
            <Link
              href="/contact"
              className="group mt-8 inline-flex h-12 w-fit items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--feastora-ink-soft)] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/35 focus-visible:outline-none"
            >
              Get in touch
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-values-title"
        className="py-4 pb-20 sm:pb-28"
      >
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
              What matters to us
            </p>
            <h2
              id="about-values-title"
              className="mt-3 font-serif text-4xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-5xl"
            >
              The heart behind every feast.
            </h2>
          </div>

          <div className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3">
            {values.map(({ title, description, icon: Icon }, index) => (
              <article
                key={title}
                className="group rounded-[24px] border border-[var(--feastora-border)] bg-[#fffdf8] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#e6c58e] hover:shadow-[0_20px_50px_rgba(27,39,30,0.08)] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[#fff0d3] text-[#946019] transition-colors group-hover:bg-[var(--feastora-accent)] group-hover:text-[var(--feastora-ink)]">
                    <Icon className="size-5" strokeWidth={1.8} />
                  </span>
                  <span className="font-serif text-3xl text-[var(--feastora-border)]">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-7 font-serif text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
                  {title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-6 text-[#667067] sm:text-base sm:leading-7">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col gap-6 rounded-[28px] bg-[var(--feastora-accent)] px-6 py-9 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:px-14">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-ink-soft)]/75 uppercase">
                Let’s plan something memorable
              </p>
              <h2 className="mt-3 max-w-3xl font-serif text-3xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-accent-tint)] sm:text-4xl">
                Your next gathering starts here.
              </h2>
            </div>
            <Link
              href="/packages"
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#234332] focus-visible:ring-4 focus-visible:ring-white/50 focus-visible:outline-none"
            >
              Explore catering
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
