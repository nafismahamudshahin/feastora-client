"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion"

import { useSiteNavbarMenuOpen } from "@/components/shared/site-shell"
import { Button, buttonVariants } from "@/components/shared/ui/button"
import { cn } from "@/lib/shared/utils"

const slides = [
  {
    title: "Birthdays",
    description:
      "Cake, candles, and a table full of favorites—celebrate the day with a menu made for everyone you love.",
    theme: "birthday",
    image: "/images/hero/birthday.jpg",
  },
  {
    title: "Corporate",
    description:
      "Executive lunches, conference spreads, and polished service that keeps every meeting on schedule.",
    theme: "corporate",
    image: "/images/hero/corporate.jpg",
  },
  {
    title: "Outdoor",
    description:
      "Garden picnics, open-air BBQs, and relaxed feasts made for celebrating outside.",
    theme: "outdoor",
    image: "/images/hero/outdoor.jpg",
  },
  {
    title: "Family",
    description:
      "Bring everyone to the table for generous shared dishes and the moments that make a gathering feel special.",
    theme: "family",
    image: "/images/hero/family.jpg",
  },
  {
    title: "Weddings",
    description:
      "Elegant multi-course feasts, live counters, and thoughtful service for your once-in-a-lifetime day.",
    theme: "weddings",
    image: "/images/hero/weddings.jpg",
  },
]

const categories = [
  { label: "Birthday", slideIndex: 0 },
  { label: "Corporate", slideIndex: 1 },
  { label: "Outdoor", slideIndex: 2 },
  { label: "Family", slideIndex: 3 },
  { label: "Weddings", slideIndex: 4 },
]

const copyVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.06, staggerChildren: 0.1 },
  },
  exit: {
    transition: { staggerChildren: 0.035, staggerDirection: -1 },
  },
}

const copyItemVariants: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      type: "spring",
      stiffness: 170,
      damping: 22,
      filter: { duration: 0.38, ease: "easeOut" },
    },
  },
  exit: {
    opacity: 0,
    y: -16,
    filter: "blur(4px)",
    transition: { duration: 0.22, ease: "easeIn" },
  },
}

export function HomeHero() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [manualInteraction, setManualInteraction] = useState(0)
  const prefersReducedMotion = useReducedMotion()
  const isMenuOpen = useSiteNavbarMenuOpen()
  const slide = slides[activeSlide]
  const isPaused = isHovered || isMenuOpen
  const visibleCategories = Array.from({ length: 3 }, (_, index) => {
    return categories[(activeSlide + index) % categories.length]
  })

  useEffect(() => {
    if (isPaused) return

    const timer = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % slides.length)
    }, 5000)

    return () => window.clearTimeout(timer)
  }, [activeSlide, isPaused, manualInteraction, prefersReducedMotion])

  function selectSlide(index: number) {
    setActiveSlide(index)
    setManualInteraction((current) => current + 1)
  }

  function moveSlide(direction: -1 | 1) {
    setActiveSlide(
      (current) => (current + direction + slides.length) % slides.length
    )
    setManualInteraction((current) => current + 1)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      moveSlide(-1)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      moveSlide(1)
    }
  }

  return (
    <main>
      <section
        id="home"
        aria-label="Featured catering events"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={cn(
          "feastora-hero relative isolate min-h-[100svh] overflow-hidden text-[var(--feastora-white)] lg:min-h-[min(100svh,940px)]"
        )}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.theme}
            aria-hidden="true"
            className="hero-backdrop"
            style={{ backgroundImage: `url("${slide.image}")` }}
            initial={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
            animate={{ opacity: 1, scale: 1.12, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(5px)" }}
            transition={{
              opacity: {
                duration: prefersReducedMotion ? 0 : 1,
                ease: [0.22, 1, 0.36, 1],
              },
              scale: {
                duration: prefersReducedMotion ? 0 : 5.4,
                ease: "linear",
              },
              filter: { duration: prefersReducedMotion ? 0 : 0.85 },
            }}
          />
        </AnimatePresence>

        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1640px] items-start px-5 pt-[128px] pb-0 sm:px-8 sm:pt-[136px] lg:px-14 lg:pt-[128px] xl:min-h-[100svh] xl:items-center xl:pt-[104px] xl:pb-40">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={slide.theme}
              className="flex min-h-0 w-full max-w-[680px] flex-col justify-center lg:min-h-[500px]"
              variants={copyVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <motion.span
                variants={copyItemVariants}
                className="inline-flex w-fit rounded-full border border-white/35 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--feastora-white)] backdrop-blur-sm sm:px-5 sm:text-xs"
              >
                CATERING MARKETPLACE{" "}
                <span className="mx-2 text-[var(--feastora-accent)]">·</span>{" "}
                PAY AFTER THE EVENT
              </motion.span>

              <motion.h1
                variants={copyItemVariants}
                aria-live="polite"
                className="mt-8 font-serif text-[clamp(3.4rem,10vw,9rem)] leading-[0.82] tracking-[-0.065em] sm:mt-10"
              >
                <span className="block">Catering for</span>
                <span className="mt-2 block font-serif font-medium text-[var(--feastora-accent)] italic">
                  {slide.title}
                </span>
              </motion.h1>

              <motion.p
                variants={copyItemVariants}
                className="mt-8 max-w-[550px] text-base leading-7 text-[var(--feastora-paper-soft)]/90 sm:mt-10 sm:text-lg sm:leading-8"
              >
                {slide.description}
              </motion.p>

              <motion.div
                variants={copyItemVariants}
                className="mt-9 flex flex-col gap-3 sm:mt-12 sm:flex-row sm:gap-4"
              >
                <Link
                  href="/packages"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 rounded-full bg-[var(--feastora-accent)] px-7 text-sm font-semibold text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)] sm:h-14 sm:px-8 sm:text-base"
                  )}
                >
                  Explore Catering Services
                </Link>
                <Link
                  href="/signup"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 rounded-full border-[var(--feastora-paper-soft)]/80 bg-transparent px-7 text-sm font-semibold text-[var(--feastora-white)] hover:bg-white/10 hover:text-white sm:h-14 sm:px-8 sm:text-base"
                  )}
                >
                  Become a Catering Partner
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative z-10 mt-8 pb-6 xl:absolute xl:inset-x-0 xl:bottom-8 xl:mt-0 xl:pb-0">
          <div className="mx-auto flex w-full max-w-[1640px] flex-col gap-5 px-5 sm:px-8 lg:px-14 xl:flex-row xl:items-end xl:justify-between">
            <div
              className="flex items-center gap-3 sm:gap-4"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="size-10 rounded-full border-white/80 bg-transparent text-white hover:bg-white/10 hover:text-white sm:size-14"
                aria-label="Previous featured event"
                onClick={() => moveSlide(-1)}
              >
                <ArrowLeft />
              </Button>
              <Button
                type="button"
                size="icon-lg"
                className="size-10 rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)] sm:size-14"
                aria-label="Next featured event"
                onClick={() => moveSlide(1)}
              >
                <ArrowRight />
              </Button>
              <p className="font-serif text-3xl font-semibold">
                {String(activeSlide + 1).padStart(2, "0")}
                <span className="ml-1 font-sans text-sm font-medium text-white/70">
                  / 05
                </span>
              </p>
              <div className="flex flex-1 items-center gap-2 sm:max-w-[260px]">
                {slides.map((item, index) => (
                  <button
                    key={item.title}
                    type="button"
                    className="hero-progress"
                    aria-label={`Show ${item.title} slide`}
                    aria-pressed={activeSlide === index}
                    onClick={() => selectSlide(index)}
                  >
                    <span
                      key={manualInteraction}
                      className={cn(
                        "hero-progress__fill",
                        activeSlide === index && "hero-progress__fill--active",
                        prefersReducedMotion &&
                          activeSlide === index &&
                          "hero-progress__fill--reduced"
                      )}
                      style={{
                        animationPlayState: isPaused ? "paused" : "running",
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div
              className="w-full xl:w-[30%] xl:max-w-[440px]"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div
                role="group"
                aria-label="Featured category slides"
                className="grid grid-cols-3 gap-2 md:gap-3 xl:gap-4"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {visibleCategories.map((category) => (
                    <motion.button
                      key={category.label}
                      type="button"
                      layout="position"
                      initial={{
                        opacity: 0,
                        x: 64,
                        scale: 0.92,
                        filter: "blur(5px)",
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        filter: "blur(0px)",
                      }}
                      exit={{
                        opacity: 0,
                        x: -64,
                        scale: 0.92,
                        filter: "blur(4px)",
                      }}
                      transition={{
                        layout: prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 280, damping: 30 },
                        opacity: {
                          duration: prefersReducedMotion ? 0 : 0.38,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        x: {
                          duration: prefersReducedMotion ? 0 : 0.58,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        scale: {
                          duration: prefersReducedMotion ? 0 : 0.58,
                          ease: [0.22, 1, 0.36, 1],
                        },
                        filter: { duration: prefersReducedMotion ? 0 : 0.45 },
                        y: prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 28 },
                      }}
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { y: -7, scale: 1.025 }
                      }
                      whileTap={
                        prefersReducedMotion ? undefined : { scale: 0.97 }
                      }
                      className="hero-category-card"
                      style={{
                        backgroundImage: `url("${slides[category.slideIndex].image}")`,
                      }}
                      aria-label={`Show ${category.label} banner`}
                      aria-pressed={activeSlide === category.slideIndex}
                      onClick={() => selectSlide(category.slideIndex)}
                    >
                      {activeSlide === category.slideIndex && (
                        <motion.span
                          layoutId="active-category-frame"
                          className="hero-category-card__active-frame"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 320, damping: 30 }
                          }
                        />
                      )}
                      <span className="hero-category-card__label">
                        {category.label}
                      </span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
