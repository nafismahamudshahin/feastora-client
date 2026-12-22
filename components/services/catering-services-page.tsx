"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search, Sparkles } from "lucide-react"
import { motion, useReducedMotion, type Variants } from "framer-motion"

const services = [
  {
    name: "Weddings",
    category: "Wedding",
    image: "/images/hero/weddings.jpg",
    description:
      "Thoughtful menus for intimate ceremonies, lively receptions, and every moment in between.",
  },
  {
    name: "Corporate",
    category: "Corporate",
    image: "/images/hero/corporate.jpg",
    description:
      "Catering ideas for team lunches, meetings, conferences, and company celebrations.",
  },
  {
    name: "Birthdays",
    category: "Birthday",
    image: "/images/hero/birthday.jpg",
    description:
      "Bring the favorites together for a birthday celebration everyone can enjoy.",
  },
  {
    name: "Outdoor",
    category: "Outdoor",
    image: "/images/hero/outdoor.jpg",
    description:
      "Easygoing food inspiration for garden parties, picnics, and open-air events.",
  },
  {
    name: "Family gatherings",
    category: "Family",
    image: "/images/hero/family.jpg",
    description:
      "Find a menu for sharing stories, passing plates, and bringing everyone together.",
  },
]

const filters = ["All occasions", ...services.map((service) => service.name)]

export function CateringServicesPage() {
  const [activeFilter, setActiveFilter] = useState("All occasions")
  const [search, setSearch] = useState("")
  const prefersReducedMotion = useReducedMotion()

  const filteredServices = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return services.filter((service) => {
      const matchesFilter =
        activeFilter === "All occasions" || service.name === activeFilter
      const matchesSearch =
        !normalizedSearch ||
        `${service.name} ${service.description}`
          .toLowerCase()
          .includes(normalizedSearch)

      return matchesFilter && matchesSearch
    })
  }, [activeFilter, search])

  const gridVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.1,
      },
    },
  }
  const cardVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.5,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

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
            Catering for every occasion
          </p>
          <h1 className="mt-6 max-w-4xl font-serif text-5xl leading-[1.02] font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            Find the right feast for{" "}
            <span className="text-[var(--feastora-accent)] italic">
              your kind of gathering.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-7 text-[var(--feastora-white)]/70 sm:text-base sm:leading-8">
            Explore catering inspiration for the moments that bring people
            together. Choose an occasion to get started.
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-24 pb-20 sm:pb-28 lg:-mt-28">
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <div className="rounded-[30px] border border-[var(--feastora-border)] bg-[#fffdf8] p-5 shadow-[0_32px_90px_rgba(27,39,30,0.12)] sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
                  Browse by occasion
                </p>
                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-4xl">
                  What are you celebrating?
                </h2>
              </div>

              <label className="relative block w-full lg:max-w-sm">
                <span className="sr-only">Search catering occasions</span>
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#879087]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search occasions..."
                  className="h-12 w-full rounded-full border border-[var(--feastora-border)] bg-white pr-5 pl-11 text-sm text-[var(--feastora-ink)] transition outline-none placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/20"
                />
              </label>
            </div>

            <div
              aria-label="Filter by occasion"
              className="mt-6 flex gap-2 overflow-x-auto pb-2"
            >
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    activeFilter === filter
                      ? "bg-[var(--feastora-ink)] text-white"
                      : "border border-[#e6dfd3] bg-white text-[#667067] hover:border-[#d9b477] hover:text-[var(--feastora-ink)]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <p
              aria-live="polite"
              className="text-sm font-medium text-[#667067]"
            >
              {filteredServices.length}{" "}
              {filteredServices.length === 1 ? "occasion" : "occasions"} to
              explore
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#273b2f] transition-colors hover:text-[#956019]"
            >
              Need help choosing?
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {filteredServices.length > 0 ? (
            <motion.div
              key={`${activeFilter}-${search}`}
              variants={gridVariants}
              initial={prefersReducedMotion ? false : "hidden"}
              animate="visible"
              className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredServices.map((service) => (
                <motion.article
                  key={service.category}
                  variants={cardVariants}
                  className="group overflow-hidden rounded-[26px] border border-[var(--feastora-border)] bg-[#fffdf8] shadow-[0_12px_35px_rgba(27,39,30,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_rgba(27,39,30,0.12)]"
                >
                  <div className="relative h-64 overflow-hidden bg-[#e8e0d3] sm:h-72">
                    <Image
                      src={service.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--feastora-night)]/65 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full border border-white/30 bg-[var(--feastora-night)]/35 px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md">
                      Feastora occasions
                    </span>
                    <h3 className="absolute right-5 bottom-5 left-5 font-serif text-3xl font-semibold text-white sm:text-4xl">
                      {service.name}
                    </h3>
                  </div>
                  <div className="p-5 sm:p-6">
                    <p className="min-h-12 text-sm leading-6 text-[#667067] sm:text-base sm:leading-7">
                      {service.description}
                    </p>
                    <Link
                      href="/contact"
                      className="group/link mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#273b2f] transition-colors hover:text-[#956019]"
                    >
                      Ask about this occasion
                      <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          ) : (
            <div className="mt-5 rounded-[26px] border border-dashed border-[#d9d0c0] bg-white/70 px-6 py-16 text-center">
              <Sparkles className="mx-auto size-7 text-[#b77b22]" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
                No matching occasions
              </h3>
              <p className="mt-2 text-sm text-[#667067]">
                Try another search or clear the selected filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setActiveFilter("All occasions")
                }}
                className="mt-5 rounded-full bg-[var(--feastora-ink)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--feastora-ink-soft)]"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col gap-6 rounded-[28px] bg-[var(--feastora-ink)] px-6 py-9 text-[var(--feastora-white)] sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:px-14">
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent)] uppercase">
                Planning something special?
              </p>
              <h2 className="mt-3 max-w-3xl font-serif text-3xl leading-tight font-semibold tracking-[-0.04em] sm:text-4xl">
                Let’s find a menu that feels like you.
              </h2>
            </div>
            <Link
              href="/contact"
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-semibold text-[var(--feastora-ink)] transition-colors hover:bg-[var(--feastora-accent-hover)] focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
            >
              Talk to Feastora
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
