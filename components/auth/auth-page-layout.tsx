import Link from "next/link"
import { Utensils } from "lucide-react"
import type { ReactNode } from "react"

type AuthPageLayoutProps = {
  children: ReactNode
  description: string
  eyebrow: string
  image: string
  title: string
}

export function AuthPageLayout({
  children,
  description,
  eyebrow,
  image,
  title,
}: AuthPageLayoutProps) {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-[#101c16] px-4 pt-28 pb-8 sm:px-6 sm:pt-32 lg:px-8 lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-56 left-1/2 size-[38rem] -translate-x-1/2 rounded-full bg-[#f3a935]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-52 -bottom-64 size-[34rem] rounded-full bg-[#5b9972]/10 blur-[120px]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/10 bg-[#fcf8f0] shadow-[0_40px_120px_rgba(0,0,0,0.34)] lg:min-h-[700px] lg:grid-cols-[0.94fr_1.06fr]">
        <aside className="relative hidden overflow-hidden lg:block">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${image}")` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#101c16]/35 via-[#101c16]/68 to-[#101c16]/95"
          />
          <div
            aria-hidden="true"
            className="absolute -right-20 bottom-10 size-64 rounded-full bg-[#f3a935]/15 blur-[90px]"
          />
          <div className="relative flex h-full flex-col justify-between p-10 text-[#fbf4e8] xl:p-14">
            <Link
              href="/"
              aria-label="Feastora home"
              className="inline-flex w-fit items-center gap-3"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-[#f3a935] text-[#14271e] shadow-lg shadow-black/15">
                <Utensils className="size-5" strokeWidth={2.5} />
              </span>
              <span className="font-serif text-3xl font-semibold tracking-tight">
                Feastora
              </span>
            </Link>

            <div className="max-w-md py-12">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#f3a935] uppercase backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#f3a935]" />
                Catering, made simple
              </p>
              <h2 className="mt-6 font-serif text-5xl leading-[1.03] tracking-[-0.04em] xl:text-6xl">
                Moments are better around the{" "}
                <span className="text-[#f3a935] italic">table.</span>
              </h2>
              <p className="mt-6 max-w-sm text-base leading-7 text-[#fbf4e8]/78">
                Bring people together with food worth remembering. Find a
                trusted caterer for every kind of celebration.
              </p>

              <div className="mt-9 flex flex-wrap gap-2">
                {["Weddings", "Birthdays", "Everyday gatherings"].map(
                  (occasion) => (
                    <span
                      key={occasion}
                      className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-[#fbf4e8]/85 backdrop-blur-sm"
                    >
                      {occasion}
                    </span>
                  )
                )}
              </div>
            </div>

            <p className="flex items-center gap-2 text-xs text-[#fbf4e8]/65">
              <span className="size-1.5 rounded-full bg-[#f3a935]" />
              Good food. Great company. Unforgettable moments.
            </p>
          </div>
        </aside>

        <section className="relative flex items-center justify-center px-6 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 size-56 rounded-full bg-[#f3a935]/10 blur-[90px]"
          />
          <div className="relative w-full max-w-[440px]">
            <div className="mb-8 lg:hidden">
              <Link
                href="/"
                aria-label="Feastora home"
                className="inline-flex items-center gap-2 text-[#17231b]"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-[#f3a935]">
                  <Utensils className="size-4" strokeWidth={2.5} />
                </span>
                <span className="font-serif text-2xl font-semibold">
                  Feastora
                </span>
              </Link>
            </div>

            <p className="text-[11px] font-bold tracking-[0.18em] text-[#9a6b22] uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.04em] text-[#17231b] sm:text-[2.8rem]">
              {title}
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[#667067] sm:text-base">
              {description}
            </p>

            <div className="mt-8">{children}</div>
          </div>
        </section>
      </div>
    </main>
  )
}
