"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Bot, MessageSquare, Send, X } from "lucide-react"

import { fetchPublicPackages } from "@/lib/public/packages-api"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"

type AssistantMessage = {
  id: string
  role: "user" | "assistant"
  text: string
  recommendations?: PublicCateringPackage[]
  guestCount?: number
}

const SUGGESTIONS = [
  "How does payment work?",
  "Vegetarian options",
  "Add a dessert",
  "Birthday party for 80 guests, 40,000 BDT",
]

function parseNumber(value: string) {
  const cleaned = value.replace(/,/g, "")
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

function parseEventDetails(input: string) {
  const guestMatch =
    input.match(/(\d[\d,]*)\s*(?:guests?|people|persons?|pax)/i) ??
    input.match(/(?:for|of)\s*(\d[\d,]*)/i)
  const guests = guestMatch ? parseNumber(guestMatch[1]) : null

  const budgetMatch =
    input.match(/(\d[\d,]*)\s*(?:bdt|taka|tk|৳)/i) ??
    input.match(
      /(?:budget|around|under|within|max|about|total)[^\d]*(?:৳|bdt|taka|tk)?\s*(\d[\d,]*)/i
    )
  let budget = budgetMatch ? parseNumber(budgetMatch[1]) : null

  if (guests !== null && budget === guests) {
    const otherNumbers = [
      ...input.matchAll(/(\d[\d,]*)/g),
    ].map((match) => parseNumber(match[1]))
    budget = otherNumbers.find((num) => num !== null && num !== guests) ?? null
  }

  return { guests, budget }
}

function buildReply(
  input: string,
  packages: PublicCateringPackage[]
): Omit<AssistantMessage, "id" | "role"> {
  const text = input.toLowerCase()
  const { guests, budget } = parseEventDetails(input)

  if (/payment|pay|bKash|stripe|sslcommerz/i.test(text)) {
    return {
      text: "Choose a package, share your event details, and complete payment through Stripe or SSLCommerz. You can track payment status anytime in My booking, and your catering manager confirms the event once payment is verified.",
    }
  }

  if (/vegetarian|veg\b|vegan|salad/i.test(text)) {
    const matches = packages
      .filter((item) =>
        item.menuItems.some((menu) =>
          /veg|vegetarian|salad|greens|paneer|mushroom|vegetable/i.test(
            `${menu.name} ${menu.description}`
          )
        )
      )
      .slice(0, 2)
    return {
      text: matches.length
        ? "These menus include vegetarian-friendly dishes — and you can always request custom vegetarian items when booking:"
      : "Our managers can tailor vegetarian dishes for any package. Add your preferences in the booking notes, and we'll prepare a menu around them.",
      recommendations: matches,
    }
  }

  if (/dessert|sweet|cake|mishti|pudding/i.test(text)) {
    const matches = packages
      .filter((item) =>
        item.menuItems.some((menu) =>
          /dessert|sweet|cake|pudding|mishti|halwa|gulab/i.test(
            `${menu.name} ${menu.description}`
          )
        )
      )
      .slice(0, 2)
    return {
      text: matches.length
        ? "These packages already include something sweet:"
        : "You can add desserts to any package in your booking notes. Our managers will price and confirm the add-on before finalizing.",
      recommendations: matches,
    }
  }

  if (guests && budget && guests > 0 && budget > 0) {
    const perPerson = Math.round(budget / guests)
    const fits = packages
      .filter(
        (item) =>
          item.minimumGuests <= guests &&
          item.pricePerPerson * guests <= budget
      )
      .sort(
        (a, b) =>
          Math.abs(a.pricePerPerson - perPerson) -
          Math.abs(b.pricePerPerson - perPerson)
      )
      .slice(0, 2)
    const fallback = packages
      .filter((item) => item.minimumGuests <= guests)
      .sort(
        (a, b) =>
          Math.abs(a.pricePerPerson - perPerson) -
          Math.abs(b.pricePerPerson - perPerson)
      )
      .slice(0, 2)
    const picks = fits.length ? fits : fallback

    return {
      text: `For ${guests} guests, ${budget.toLocaleString("en-BD")} BDT is about ${perPerson.toLocaleString("en-BD")} per person. ${
        fits.length
          ? "These packages fit:"
          : "No packages fit that exact budget, but these are the closest:"
      }`,
      recommendations: picks,
      guestCount: guests,
    }
  }

  if (guests && guests > 0) {
    const picks = packages
      .filter((item) => item.minimumGuests <= guests)
      .slice(0, 2)
    return {
      text: `For ${guests} guests, these packages are available:`,
      recommendations: picks,
      guestCount: guests,
    }
  }

  if (budget && budget > 0) {
    const picks = packages
      .filter((item) => item.pricePerPerson <= budget)
      .slice(0, 2)
    return {
      text: `Within ${budget.toLocaleString("en-BD")} BDT per person, these packages fit:`,
      recommendations: picks,
      guestCount: undefined,
    }
  }

  const keyword = ["birthday", "wedding", "corporate", "family", "bbq", "seafood", "tea"].find(
    (word) => text.includes(word)
  )
  if (keyword) {
    const picks = packages
      .filter((item) =>
        `${item.name} ${item.category} ${item.description}`
          .toLowerCase()
          .includes(keyword)
      )
      .slice(0, 2)
    if (picks.length) {
      return {
        text: `Here are ${keyword} packages from our live catalog:`,
        recommendations: picks,
      }
    }
  }

  return {
    text: "Tell me your guest count and budget — for example “80 guests, 40,000 BDT” — and I'll suggest the best packages from our live menu.",
    recommendations: packages.slice(0, 2),
  }
}

export function FeastoraAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! Tell me your guest count and budget and I'll suggest the best Feastora packages for your event.",
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [packages, setPackages] = useState<PublicCateringPackage[]>([])
  const [provider, setProvider] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const messageIdRef = useRef(0)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isOpen || packages.length) return
    const controller = new AbortController()
    fetchPublicPackages({ limit: 100 }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setPackages(result.packages)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [isOpen, packages.length])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [messages, isTyping, isOpen])

  async function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || isTyping) return

    messageIdRef.current += 1
    const userId = `user-${messageIdRef.current}`
    const userMessage: AssistantMessage = {
      id: userId,
      role: "user",
      text,
    }
    const history = messages.slice(-6).map((item) => ({
      role: item.role,
      content: item.text,
    }))
    setMessages((current) => [...current, userMessage])
    setInput("")
    setIsTyping(true)

    let reply: Omit<AssistantMessage, "id" | "role"> | null = null

    try {
      const response = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      })
      if (response.ok) {
        const data = (await response.json()) as {
          provider?: string
          reply?: string
          packageIds?: string[]
          guestCount?: number | null
        }
        if (data.provider && data.provider !== "none") {
          setProvider(data.provider)
          const ids = Array.isArray(data.packageIds) ? data.packageIds : []
          let catalog = packages
          if (
            ids.length &&
            ids.some((id) => !catalog.some((item) => item.id === id))
          ) {
            try {
              const result = await fetchPublicPackages({ limit: 100 })
              catalog = result.packages
              setPackages(result.packages)
            } catch {
              // Keep the cached catalog if the request fails.
            }
          }
          reply = {
            text: data.reply || buildReply(text, catalog).text,
            recommendations: ids
              .map((id) => catalog.find((item) => item.id === id))
              .filter((item): item is PublicCateringPackage => Boolean(item)),
            guestCount:
              typeof data.guestCount === "number" ? data.guestCount : undefined,
          }
        }
      }
    } catch {
      // Fall back to local catalog matching when the AI service is unavailable.
    }

    window.setTimeout(() => {
      messageIdRef.current += 1
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${messageIdRef.current}`,
          role: "assistant",
          ...(reply ?? buildReply(text, packages)),
        },
      ])
      setIsTyping(false)
    }, prefersReducedMotion ? 0 : 450)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="Feastora Assistant"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-24 z-50 flex max-h-[min(76vh,680px)] w-[min(92vw,400px)] flex-col overflow-hidden rounded-[24px] border border-[var(--feastora-border)] bg-[var(--feastora-paper)] shadow-[0_28px_80px_rgba(16,24,39,0.28)] sm:right-6"
          >
            <div className="relative isolate flex items-center gap-3 overflow-hidden bg-[var(--feastora-night)] px-5 py-4 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-10 -z-10 size-44 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.25),transparent_68%)]"
              />
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-night)] shadow-[0_6px_18px_rgba(255,107,87,0.35)]">
                <Bot className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-serif text-base leading-none font-semibold">
                  Feastora Assistant
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/60">
                  <span className="size-1.5 rounded-full bg-[var(--feastora-mint)]" />
                  Suggests from live package data
                  {provider && (
                    <span className="ml-1 rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-[var(--feastora-accent-bright)]">
                      {provider}
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#fbf6ec] px-4 py-5">
              {messages.map((message) =>
                message.role === "user" ? (
                  <div
                    key={message.id}
                    className="ml-auto max-w-[86%] rounded-2xl rounded-br-md bg-[var(--feastora-night)] px-4 py-3 text-[13px] leading-6 text-white shadow-sm"
                  >
                    {message.text}
                  </div>
                ) : (
                  <div key={message.id} className="space-y-2.5">
                    <div className="mr-auto max-w-[94%] rounded-2xl rounded-bl-md border border-[#eee5d7] bg-white px-4 py-3 text-[13px] leading-6 text-[var(--feastora-ink-soft)] shadow-[0_4px_14px_rgba(27,39,30,0.04)]">
                      {message.text}
                    </div>
                    {message.recommendations?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#eee5d7] bg-white p-3.5 shadow-[0_4px_14px_rgba(27,39,30,0.04)] transition hover:border-[var(--feastora-accent)]/50"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl",
                            getSafeProfileImageUrl(item.imageUrl)
                              ? "bg-[var(--feastora-paper)]"
                              : "bg-[var(--feastora-accent-tint)]"
                          )}
                        >
                          {getSafeProfileImageUrl(item.imageUrl) ? (
                            // User-provided URLs are dynamic, so render directly instead of using Next's image optimizer.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={getSafeProfileImageUrl(item.imageUrl) ?? ""}
                              alt=""
                              className="size-full object-cover"
                            />
                          ) : (
                            <>
                              <span className="absolute top-2 left-2 size-3 rounded-full bg-[#f2b45c]" />
                              <span className="absolute top-3 right-2 size-3 rounded-full bg-[var(--feastora-accent)]" />
                              <span className="absolute bottom-2 left-3.5 size-3 rounded-full bg-[var(--feastora-mint)]" />
                            </>
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-serif text-sm font-semibold text-[var(--feastora-ink)]">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[var(--feastora-muted)]">
                            BDT {item.pricePerPerson.toLocaleString("en-BD")} /
                            person · min {item.minimumGuests} guests
                          </p>
                          {message.guestCount && (
                            <p className="mt-1 text-xs font-bold text-[var(--feastora-ink)]">
                              {message.guestCount} guests = BDT{" "}
                              {(
                                item.pricePerPerson * message.guestCount
                              ).toLocaleString("en-BD")}
                            </p>
                          )}
                        </div>
                        <Link
                          href={`/packages/${encodeURIComponent(item.id)}`}
                          onClick={() => setIsOpen(false)}
                          className="shrink-0 rounded-full bg-[var(--feastora-accent)] px-3.5 py-1.5 text-xs font-bold text-[var(--feastora-night)] transition hover:bg-[var(--feastora-accent-hover)]"
                        >
                          View
                        </Link>
                      </div>
                    ))}
                  </div>
                )
              )}

              {isTyping && (
                <div
                  aria-label="Assistant is typing"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#eee5d7] bg-white px-4 py-2.5 shadow-sm"
                >
                  {[0, 1, 2].map((index) => (
                    <motion.span
                      key={index}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { y: [0, -4, 0], opacity: [0.5, 1, 0.5] }
                      }
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: index * 0.15,
                      }}
                      className="size-1.5 rounded-full bg-[var(--feastora-night)]/70"
                    />
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-[var(--feastora-border)] bg-white p-4">
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={isTyping}
                    className="rounded-full border border-[#e4d9c8] px-3 py-1.5 text-[11px] font-medium text-[var(--feastora-ink-soft)] transition hover:border-[var(--feastora-accent)] hover:bg-[var(--feastora-accent-tint)] disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Describe your event"
                  aria-label="Describe your event"
                  className="h-11 min-w-0 flex-1 rounded-full border border-transparent bg-[#fbf6ec] px-4 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent)]"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-night)] shadow-[0_8px_20px_rgba(255,107,87,0.32)] transition hover:bg-[var(--feastora-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="size-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {!isOpen && (
        <motion.button
          type="button"
          onClick={() => setIsOpen(true)}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          className="fixed right-4 bottom-6 z-50 inline-flex items-center gap-3 rounded-full bg-[var(--feastora-night)] py-2.5 pr-6 pl-2.5 text-white shadow-[0_16px_44px_rgba(16,24,39,0.24)] transition hover:bg-[#17293d] sm:right-6"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-night)]">
            <MessageSquare className="size-5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            Ask the assistant
          </span>
        </motion.button>
      )}
    </>
  )
}
