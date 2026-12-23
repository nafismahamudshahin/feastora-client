"use client"

import type { FormEvent } from "react"
import { Send } from "lucide-react"
import { toast } from "sonner"

const fieldClassName =
  "h-12 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/20"

export function ContactForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name")).trim()
    const email = String(formData.get("email")).trim()
    const topic = String(formData.get("topic"))
    const message = String(formData.get("message")).trim()
    const subject = `${topic} — message from ${name}`
    const body = [`Name: ${name}`, `Email: ${email}`, "", message].join("\n")

    toast.info("Opening your email app with your message.")
    window.location.href = `mailto:hello@feastora.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="contact-name"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Your name
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Full name"
            className={fieldClassName}
            required
          />
        </div>
        <div className="space-y-2">
          <label
            htmlFor="contact-email"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={fieldClassName}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="contact-topic"
          className="text-sm font-medium text-[var(--feastora-ink-soft)]"
        >
          What can we help with?
        </label>
        <select
          id="contact-topic"
          name="topic"
          defaultValue="General question"
          className={`${fieldClassName} appearance-none`}
        >
          <option>General question</option>
          <option>Finding catering</option>
          <option>Becoming a catering partner</option>
          <option>Website feedback</option>
        </select>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="contact-message"
          className="text-sm font-medium text-[var(--feastora-ink-soft)]"
        >
          Your message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder="Tell us a little about what you need..."
          className="w-full resize-y rounded-xl border border-[var(--feastora-border)] bg-white px-4 py-3 text-sm text-[var(--feastora-ink)] transition outline-none placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/20"
          required
        />
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-5 text-[var(--feastora-muted)]">
          Your email app will open so you can review and send your message.
        </p>
        <button
          type="submit"
          className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--feastora-ink-soft)] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/35 focus-visible:outline-none"
        >
          Open email app
          <Send className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </form>
  )
}
