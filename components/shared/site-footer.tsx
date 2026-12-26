"use client"

import Link from "next/link"
import { ArrowUpRight, Camera, Mail, MapPin, Utensils } from "lucide-react"
import { motion, useReducedMotion, type Variants } from "framer-motion"

import { Button } from "@/components/shared/ui/button"

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const linkGroups = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Catering Services", href: "/packages" },
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Occasions",
    links: [
      { label: "Weddings", href: "/packages?category=Wedding%20Catering" },
      { label: "Corporate", href: "/packages?category=Corporate%20Catering" },
      { label: "Birthdays", href: "/packages?category=Birthday%20Catering" },
      { label: "Outdoor", href: "/packages?category=Outdoor%20Catering" },
      { label: "Family", href: "/packages?category=Family%20Gathering" },
    ],
  },
]

const socialLinks = [
  { label: "X", href: "https://x.com", icon: XBrandIcon, text: null },
  {
    label: "Facebook",
    href: "https://facebook.com",
    icon: null,
    text: "f",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: Camera,
    text: null,
  },
]

export function SiteFooter() {
  const prefersReducedMotion = useReducedMotion()
  const revealVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.65,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  }
  const groupVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: prefersReducedMotion ? 0 : 0.09 },
    },
  }

  return (
    <footer className="relative isolate overflow-hidden bg-[var(--feastora-ink)] text-[var(--feastora-white)]">
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? { opacity: 0.12 }
            : {
                opacity: [0.1, 0.2, 0.1],
                scale: [1, 1.08, 1],
                x: [0, -14, 0],
                y: [0, 12, 0],
              }
        }
        transition={{ duration: 14, ease: "easeInOut", repeat: Infinity }}
        className="pointer-events-none absolute -top-40 -right-32 size-[28rem] rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.22)_0%,transparent_70%)]"
      />
      <div className="relative mx-auto max-w-[1640px] px-5 pt-14 pb-7 sm:px-8 sm:pt-16 lg:px-14">
        <motion.div
          variants={groupVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.14 }}
          className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-[1.45fr_0.65fr_0.75fr_1fr] lg:gap-x-12"
        >
          <motion.div
            variants={revealVariants}
            className="col-span-2 lg:col-span-1"
          >
            <Link
              href="/"
              aria-label="Feastora home"
              className="inline-flex items-center gap-3"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-ink)]">
                <Utensils className="size-5" strokeWidth={2.5} />
              </span>
              <span className="font-serif text-3xl font-semibold tracking-tight">
                Feastora
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-[var(--feastora-white)]/75 sm:text-base">
              The easiest way to find, book, and pay for catering you can trust.
            </p>

            <div className="mt-7 max-w-md">
              <h2 className="text-sm font-semibold tracking-wide text-[var(--feastora-accent)]">
                A little feast in your inbox
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--feastora-white)]/65">
                Get fresh menus and event inspiration from Feastora.
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="footer-email">
                  Your email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  placeholder="Your email address"
                  className="h-11 min-w-0 flex-1 rounded-full border border-white/20 bg-white/5 px-4 text-sm text-white transition-colors outline-none placeholder:text-white/45 focus:border-[var(--feastora-accent)] focus:ring-2 focus:ring-[var(--feastora-accent)]/25"
                />
                <motion.div
                  whileHover={
                    prefersReducedMotion ? undefined : { scale: 1.03 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                >
                  <Button
                    type="button"
                    className="h-11 w-full rounded-full bg-[var(--feastora-accent)] px-5 font-semibold text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)] sm:w-auto"
                  >
                    Subscribe
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {linkGroups.map((group) => (
            <motion.nav
              key={group.title}
              variants={revealVariants}
              aria-label={group.title}
            >
              <h2 className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent)] uppercase">
                {group.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-[var(--feastora-white)]/75 transition-colors hover:text-[var(--feastora-accent)] sm:text-base"
                    >
                      {link.label}
                      <ArrowUpRight className="size-3.5 -translate-y-0.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}

          <motion.div
            variants={revealVariants}
            className="col-span-2 sm:col-span-1"
          >
            <h2 className="text-xs font-bold tracking-[0.16em] text-[var(--feastora-accent)] uppercase">
              Contact
            </h2>
            <div className="mt-5 space-y-4 text-sm text-[var(--feastora-white)]/75 sm:text-base">
              <a
                href="mailto:hello@feastora.com"
                className="flex items-center gap-3 transition-colors hover:text-[var(--feastora-accent)]"
              >
                <Mail className="size-4 shrink-0 text-[var(--feastora-accent)]" />
                hello@feastora.com
              </a>
              <p className="flex items-center gap-3">
                <MapPin className="size-4 shrink-0 text-[var(--feastora-accent)]" />
                Mymensingh, Bangladesh
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2.5">
              {socialLinks.map(({ label, href, icon: Icon, text }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  whileHover={
                    prefersReducedMotion ? undefined : { y: -3, scale: 1.04 }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  className="flex size-10 items-center justify-center rounded-full border border-white/20 text-[var(--feastora-white)] transition-colors hover:border-[var(--feastora-accent)] hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                >
                  {Icon ? (
                    <Icon className="size-4" />
                  ) : (
                    <span className="font-serif text-lg font-bold">{text}</span>
                  )}
                </motion.a>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/15 pt-5 text-xs text-[var(--feastora-white)]/60 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {new Date().getFullYear()} Feastora. All rights reserved.</p>
          <div className="flex gap-5">
            <Link
              href="/terms"
              className="transition-colors hover:text-[var(--feastora-accent)]"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-[var(--feastora-accent)]"
            >
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
