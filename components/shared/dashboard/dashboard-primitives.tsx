"use client"

import type { ReactNode } from "react"
import { Inbox } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
      className="relative isolate overflow-hidden rounded-[26px] bg-[var(--feastora-night)] px-6 py-7 text-white shadow-[0_20px_60px_rgba(16,24,39,0.12)] sm:px-9 sm:py-9"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-20 -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.27),transparent_68%)]"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [0, 14, 0],
                y: [0, -10, 0],
                scale: [1, 1.06, 1],
              }
        }
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-base">
            {description}
          </p>
        </div>
        {action}
      </div>
    </motion.section>
  )
}

export function Panel({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: LucideIcon
  children: ReactNode
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.32 }}
      className="rounded-2xl border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-[var(--feastora-ink)]">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-5 text-[var(--feastora-muted)]">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </motion.section>
  )
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
}: {
  title: string
  description: string
  icon?: LucideIcon
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
      className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-7 text-center"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-white text-[var(--feastora-accent-deep)] shadow-sm">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-5 text-[var(--feastora-muted)]">
        {description}
      </p>
    </motion.div>
  )
}

export function PlaceholderStat({
  label,
  icon: Icon,
}: {
  label: string
  icon: LucideIcon
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.01 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
      className="rounded-2xl border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)]"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[var(--feastora-muted)]">
          {label}
        </p>
        <Icon
          className="size-4 text-[var(--feastora-accent-deep)]"
          aria-hidden="true"
        />
      </div>
      <p className="mt-4 text-2xl font-semibold text-[var(--feastora-ink)]">
        —
      </p>
      <p className="mt-1 text-xs text-[var(--feastora-muted)]">
        Data connection coming soon
      </p>
    </motion.div>
  )
}
