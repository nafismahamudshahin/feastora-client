"use client"

import { ArrowDown } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"

import { PublicPackagesSection } from "@/components/public/packages/public-packages-section"

export function CateringServicesPage() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <main className="overflow-hidden bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_76%_45%,rgba(59,203,181,0.12),transparent_32%),linear-gradient(125deg,#101827_0%,#142535_55%,#101827_100%)] pt-28 pb-12 text-white sm:pt-32 sm:pb-14 lg:pt-36 lg:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(165deg,transparent_0%,transparent_49%,rgba(22,87,63,0.26)_49.2%,rgba(22,87,63,0.26)_76%,transparent_76.2%)]"
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[8%] size-[30rem] rounded-full bg-[var(--feastora-accent)]/10 blur-[120px]"
          animate={
            prefersReducedMotion
              ? undefined
              : { x: [0, 16, 0], y: [0, -10, 0], scale: [1, 1.08, 1] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative mx-auto flex min-h-56 w-full max-w-[1640px] items-center justify-between gap-8 px-5 sm:min-h-64 sm:px-8 lg:min-h-72 lg:px-14">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
            className="relative z-10 max-w-2xl"
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[9px] font-semibold tracking-[0.14em] text-white/80 uppercase shadow-[0_8px_24px_rgba(0,0,0,0.12)] backdrop-blur-md sm:text-[10px]">
              <span className="size-1.5 rounded-full bg-[var(--feastora-accent)] shadow-[0_0_12px_var(--feastora-accent)]" />
              Curated catering packages
            </p>
            <h1 className="mt-5 max-w-2xl font-serif text-5xl leading-[0.98] font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
              Find your{" "}
              <span className="bg-gradient-to-r from-[#ff8a73] via-[var(--feastora-accent)] to-[#ffd0a8] bg-clip-text text-transparent italic">
                menu.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
              Explore thoughtfully prepared packages and find a menu for your
              next gathering.
            </p>
            <a
              href="#catering-packages"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-5 py-3 text-sm font-semibold text-[var(--feastora-night)] shadow-[0_12px_30px_rgba(255,107,87,0.22)] transition hover:-translate-y-0.5 hover:bg-[var(--feastora-accent-hover)] focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
            >
              Explore packages
              <ArrowDown
                className="size-4 transition-transform group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </motion.div>

          <motion.div
            aria-hidden="true"
            className="relative mr-[2%] hidden size-52 shrink-0 items-center justify-center sm:flex lg:size-64"
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -8, 0], rotate: [0, 1.5, 0] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="absolute inset-1 rounded-full border border-white/10 bg-white/[0.035] shadow-[0_24px_70px_rgba(0,0,0,0.22)]" />
            <div className="absolute inset-5 rounded-full bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,0.18),transparent_55%)]" />
            <div className="absolute inset-7 rounded-full border border-white/10 bg-[#203b45]/45 shadow-[inset_0_0_32px_rgba(255,255,255,0.04)]" />
            <div className="absolute inset-10 rounded-full border-[10px] border-[#f8f2e7] bg-[#eee5d4] shadow-[0_18px_40px_rgba(0,0,0,0.28),inset_0_2px_8px_rgba(0,0,0,0.12)] lg:inset-12" />
            <div className="absolute inset-[27%] rounded-full border border-[#d9cdb8] bg-[radial-gradient(circle_at_35%_25%,#fffdf7,#f3ead9)] shadow-inner" />
            <span className="absolute top-[34%] left-[35%] size-9 rounded-full bg-[#f7a930] shadow-[0_8px_16px_rgba(0,0,0,0.18)] lg:size-10" />
            <span className="absolute top-[38%] right-[29%] size-8 rounded-full bg-[#d64b31] shadow-[0_8px_16px_rgba(0,0,0,0.18)] lg:size-9" />
            <span className="absolute right-[38%] bottom-[29%] size-9 rounded-full bg-[#659b58] shadow-[0_8px_16px_rgba(0,0,0,0.18)] lg:size-10" />
            <motion.span
              className="absolute top-3 -right-2 flex size-16 items-center justify-center rounded-full border-[7px] border-[#f8f2e7] bg-[#eee5d4] shadow-[0_12px_32px_rgba(0,0,0,0.28)] lg:top-5 lg:-right-1"
              animate={
                prefersReducedMotion ? undefined : { rotate: [0, -5, 0] }
              }
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <span className="size-5 rounded-full bg-[var(--feastora-accent)]" />
            </motion.span>
            <div className="absolute bottom-1 left-0 rounded-2xl border border-white/15 bg-[#172b3b]/85 px-4 py-3 shadow-[0_16px_36px_rgba(0,0,0,0.24)] backdrop-blur-xl lg:bottom-3 lg:-left-7">
              <p className="text-[9px] font-semibold tracking-[0.14em] text-white/55 uppercase">
                Made for sharing
              </p>
              <p className="mt-1 text-xs font-semibold text-white">
                Gather around good food
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <PublicPackagesSection
        id="catering-packages"
        title="Explore catering packages"
        description="Browse our current menus and find the right fit for your event."
        catalog
      />
    </main>
  )
}
