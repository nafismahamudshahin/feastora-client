"use client"

import Link from "next/link"
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  Search,
  type LucideIcon,
} from "lucide-react"
import { motion, useReducedMotion, type Variants } from "framer-motion"

const steps: {
  number: string
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    number: "01",
    title: "Explore your options",
    description:
      "Browse catering ideas and discover menus for the kind of gathering you have in mind.",
    icon: Search,
  },
  {
    number: "02",
    title: "Choose your feast",
    description: "Find a menu that fits your occasion, guest list, and taste.",
    icon: ChefHat,
  },
  {
    number: "03",
    title: "Plan the day",
    description:
      "Share your event details with your chosen caterer and get ready to enjoy time together.",
    icon: CalendarDays,
  },
]

export function HowFeastoraWorks() {
  const prefersReducedMotion = useReducedMotion()
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: prefersReducedMotion ? 0 : 0.08,
        staggerChildren: prefersReducedMotion ? 0 : 0.14,
      },
    },
  }
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.55,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="relative isolate overflow-hidden bg-[#fbf8f1] py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-[var(--feastora-accent)]/10 blur-[100px]"
      />

      <div className="relative mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        <motion.div
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          variants={itemVariants}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
            How Feastora works
          </p>
          <h2
            id="how-it-works-title"
            className="mt-4 font-serif text-4xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-5xl"
          >
            Great gatherings,{" "}
            <span className="text-[var(--feastora-accent-deep)] italic">
              made simpler.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#667067] sm:text-base sm:leading-7">
            From the first menu idea to the day you gather, Feastora helps you
            find catering that feels right for your event.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-3 lg:gap-6"
        >
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <motion.article
                key={step.number}
                variants={itemVariants}
                className="group relative overflow-hidden rounded-[26px] border border-[#e9e2d6] bg-white/85 p-6 shadow-[0_12px_40px_rgba(27,39,30,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#e6c58e] hover:shadow-[0_22px_55px_rgba(27,39,30,0.09)] sm:p-8"
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-[#fff3dc] text-[#946019] transition-colors group-hover:bg-[var(--feastora-accent)] group-hover:text-[var(--feastora-ink)]">
                    <Icon className="size-6" strokeWidth={1.8} />
                  </span>
                  <span className="font-serif text-4xl leading-none text-[#e9e2d6] transition-colors group-hover:text-[var(--feastora-accent)]/55">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-8 font-serif text-2xl font-semibold tracking-tight text-[var(--feastora-ink)]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#667067] sm:text-base sm:leading-7">
                  {step.description}
                </p>
                <div
                  aria-hidden="true"
                  className="absolute -right-10 -bottom-16 size-36 rounded-full bg-[var(--feastora-accent)]/[0.07] transition-transform duration-500 group-hover:scale-150"
                />
              </motion.article>
            )
          })}
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          variants={itemVariants}
          className="mt-10 flex justify-center sm:mt-12"
        >
          <Link
            href="/packages"
            className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition hover:bg-[var(--feastora-ink-soft)] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/35 focus-visible:outline-none"
          >
            Explore catering
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
