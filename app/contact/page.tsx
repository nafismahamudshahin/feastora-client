import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Mail, MapPin } from "lucide-react"

import { ContactForm } from "@/components/contact/contact-form"

export default function ContactPage() {
  return (
    <main className="bg-[#fbf6ec]">
      <section className="relative isolate overflow-hidden bg-[#101c16] pt-36 pb-36 text-[#fbf4e8] sm:pt-40 sm:pb-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-56 right-[10%] size-[38rem] rounded-full bg-[#f3a935]/10 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-64 -left-40 size-[34rem] rounded-full bg-[#5b9972]/10 blur-[120px]"
        />

        <div className="relative mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#f3a935] uppercase sm:text-xs">
            <span className="size-1.5 rounded-full bg-[#f3a935]" />
            Get in touch
          </p>
          <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-[1.02] font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
            Let’s talk about your{" "}
            <span className="text-[#f3a935] italic">next gathering.</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-[#fbf4e8]/70 sm:text-base sm:leading-8">
            Questions about catering, your event, or joining Feastora? Send us a
            note. We’d love to hear what you’re planning.
          </p>
        </div>
      </section>

      <section
        aria-label="Contact Feastora"
        className="relative z-10 -mt-24 px-5 pb-20 sm:px-8 sm:pb-28 lg:-mt-28 lg:px-14"
      >
        <div className="mx-auto grid w-full max-w-[1640px] overflow-hidden rounded-[30px] border border-[#e9e1d4] bg-[#fffdf8] shadow-[0_32px_90px_rgba(27,39,30,0.12)] lg:grid-cols-[0.82fr_1.18fr]">
          <aside className="relative isolate min-h-[420px] overflow-hidden bg-[#14271e] p-7 text-[#fbf4e8] sm:p-10 lg:p-12">
            <Image
              src="/images/hero/family.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-br from-[#101c16]/85 via-[#14271e]/85 to-[#14271e]/95"
            />
            <div className="relative flex h-full flex-col">
              <p className="text-xs font-bold tracking-[0.16em] text-[#f3a935] uppercase">
                We’re here to help
              </p>
              <h2 className="mt-4 max-w-sm font-serif text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
                Every great feast starts with a conversation.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-[#fbf4e8]/70">
                Tell us what you have in mind and we’ll point you in the right
                direction.
              </p>

              <div className="mt-10 space-y-3">
                <Link
                  href="mailto:hello@feastora.com"
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-colors hover:border-[#f3a935]/40 hover:bg-white/10"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f3a935] text-[#14271e]">
                    <Mail className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-white/55">
                      Email us
                    </span>
                    <span className="mt-1 block truncate text-sm font-medium sm:text-base">
                      hello@feastora.com
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-white/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#f3a935]">
                    <MapPin className="size-5" />
                  </span>
                  <span>
                    <span className="block text-xs text-white/55">
                      Based in
                    </span>
                    <span className="mt-1 block text-sm font-medium sm:text-base">
                      Mymensingh, Bangladesh
                    </span>
                  </span>
                </div>
              </div>

              <p className="mt-auto hidden pt-10 text-xs text-white/45 sm:block">
                Good food. Great company. Unforgettable moments.
              </p>
            </div>
          </aside>

          <div className="p-6 sm:p-10 lg:p-12 xl:p-16">
            <p className="text-xs font-bold tracking-[0.16em] text-[#9a6b22] uppercase">
              Send us a message
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.04em] text-[#17231b] sm:text-4xl">
              How can we help?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#667067]">
              Fill in the details below and your email app will open with your
              message ready to send.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  )
}
