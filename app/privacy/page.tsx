import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

const sections = [
  {
    title: "1. Information We Collect",
    body: "When you register and use Feastora, we store the profile details you provide (name, email, phone number, location, bio, and profile photo URL), saved package preferences, booking requests, and reviews in our MongoDB database.",
  },
  {
    title: "2. Authentication & Session Security",
    body: "Authentication is powered by Better Auth using secure sessions and short-lived ES256 JSON Web Tokens (JWTs) verified on our Express backend. Passwords and OAuth secrets are never exposed to client-side code.",
  },
  {
    title: "3. Payment Processing",
    body: "Online payments are processed externally through Stripe or SSLCommerz. Feastora does not store your credit card numbers or banking credentials—only transaction references, status, and server-verified payment confirmations.",
  },
  {
    title: "4. AI Catering Assistant",
    body: "Messages sent to the Feastora Assistant are forwarded securely from our server to generate recommendations using our live package catalog. Do not share sensitive personal or financial information inside assistant chats.",
  },
  {
    title: "5. Contact & Data Requests",
    body: "You can update your profile details anytime inside your dashboard. For account or privacy questions, contact us at hello@feastora.com.",
  },
]

export default function PrivacyPage() {
  return (
    <main className="bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[var(--feastora-night)] pt-36 pb-20 text-white sm:pt-40 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[8%] -z-10 size-96 rounded-full bg-[radial-gradient(circle,rgba(59,203,181,0.2),transparent_68%)]"
        />
        <div className="mx-auto w-full max-w-4xl px-5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to home
          </Link>
          <p className="mt-7 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[var(--feastora-mint)] uppercase">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Privacy
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-white/65">
            How Feastora handles account, booking, and payment information.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="space-y-5 rounded-[28px] border border-[var(--feastora-border)] bg-white p-6 shadow-[0_14px_40px_rgba(16,24,39,0.05)] sm:p-10">
          {sections.map((section) => (
            <article
              key={section.title}
              className="border-b border-[var(--feastora-border)]/70 pb-5 last:border-0 last:pb-0"
            >
              <h2 className="font-serif text-xl font-semibold text-[var(--feastora-ink)]">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[var(--feastora-muted)]">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
