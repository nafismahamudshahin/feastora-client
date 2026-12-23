"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/shared/auth-client"
import { getProfileCompletion } from "@/lib/shared/profile-completion"
import type { PublicCateringPackage } from "@/lib/public/package-types"
import { fetchPublicPackage } from "@/lib/public/packages-api"
import { createCustomerBooking } from "@/lib/customer/bookings-api"

export function BookPackageForm({ packageId }: { packageId: string }) {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [cateringPackage, setCateringPackage] =
    useState<PublicCateringPackage | null>(null)
  const [isLoadingPackage, setIsLoadingPackage] = useState(true)
  const [packageError, setPackageError] = useState<string | null>(null)
  const [eventDate, setEventDate] = useState("")
  const [guestCount, setGuestCount] = useState("")
  const [eventLocation, setEventLocation] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const user = session?.user
  const profileCompletion = user ? getProfileCompletion(user) : null

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicPackage(packageId, controller.signal)
      .then((result) => {
        setCateringPackage(result)
        setGuestCount(String(result.minimumGuests))
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return
        setPackageError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load this catering package"
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingPackage(false)
      })

    return () => controller.abort()
  }, [packageId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!cateringPackage || !profileCompletion?.isComplete) return

    const parsedGuestCount = Number(guestCount)
    if (
      !Number.isSafeInteger(parsedGuestCount) ||
      parsedGuestCount < cateringPackage.minimumGuests
    ) {
      toast.error(
        `This package requires at least ${cateringPackage.minimumGuests} guests.`
      )
      return
    }

    setIsSubmitting(true)
    try {
      await createCustomerBooking({
        packageId: cateringPackage.id,
        eventDate: new Date(eventDate).toISOString(),
        guestCount: parsedGuestCount,
        eventLocation: eventLocation.trim(),
        notes: notes.trim(),
      })
      toast.success("Your booking request has been sent.")
      router.push("/dashboard/customer/bookings")
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not create your booking"
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const minimumDateTime = getMinimumDateTime()

  return (
    <main className="min-h-screen bg-[#fbf6ec]">
      <section className="bg-[var(--feastora-night)] pt-28 pb-8 text-white sm:pt-32">
        <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
          <Link
            href={
              cateringPackage ? `/packages/${cateringPackage.id}` : "/packages"
            }
            className="group inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
          >
            <ArrowLeft
              className="size-4 transition-transform group-hover:-translate-x-1"
              aria-hidden="true"
            />
            Back to package
          </Link>
          <p className="mt-7 text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-bright)] uppercase">
            Booking request
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Plan your gathering
          </h1>
          {cateringPackage && (
            <p className="mt-2 text-sm text-white/65">
              {cateringPackage.name} · ৳
              {cateringPackage.pricePerPerson.toLocaleString("en-BD")} per guest
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-[1640px] gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-14">
        <section className="rounded-3xl border border-[#eee5d7] bg-white p-5 shadow-[0_12px_36px_rgba(16,24,39,0.06)] sm:p-8">
          {isLoadingPackage || isSessionPending ? (
            <div
              role="status"
              className="flex min-h-64 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
            >
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              Loading booking details...
            </div>
          ) : packageError ? (
            <p role="alert" className="text-sm text-red-700">
              {packageError}
            </p>
          ) : !user ? (
            <div className="py-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
                Sign in to book this package
              </h2>
              <p className="mt-2 text-sm text-[var(--feastora-muted)]">
                Booking is available to signed-in customer accounts.
              </p>
              <Link
                href={`/login?callbackURL=${encodeURIComponent(`/packages/${packageId}/book`)}`}
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--feastora-accent)] px-5 text-sm font-semibold text-[var(--feastora-night)]"
              >
                Sign in to continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : user.role !== "customer" ? (
            <div className="py-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
                Customer accounts only
              </h2>
              <p className="mt-2 text-sm text-[var(--feastora-muted)]">
                Manager and admin accounts can’t place catering bookings.
              </p>
            </div>
          ) : !profileCompletion?.isComplete ? (
            <div className="py-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[#fff2ef] text-[var(--feastora-accent-deep)]">
                <ShieldCheck className="size-6" aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif text-2xl font-semibold text-[var(--feastora-ink)]">
                Complete your profile to book
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                Your profile is {profileCompletion?.percentage}% complete. Add
                the remaining details, then return to send your booking request.
              </p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#eee5d7]">
                <div
                  className="h-full rounded-full bg-[var(--feastora-accent)]"
                  style={{ width: `${profileCompletion?.percentage ?? 0}%` }}
                />
              </div>
              <Link
                href="/dashboard/profile"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
              >
                Finish your profile
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
                  Event details
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[var(--feastora-ink)] sm:text-3xl">
                  Tell us about your event
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--feastora-muted)]">
                  The catering manager will review your request and contact you
                  to confirm the details.
                </p>
              </div>

              <label className="block space-y-2 text-sm font-semibold text-[var(--feastora-ink-soft)]">
                Event date and time
                <input
                  required
                  type="datetime-local"
                  min={minimumDateTime}
                  value={eventDate}
                  onChange={(event) => setEventDate(event.target.value)}
                  className={inputClassName}
                />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block space-y-2 text-sm font-semibold text-[var(--feastora-ink-soft)]">
                  Number of guests
                  <input
                    required
                    type="number"
                    min={cateringPackage?.minimumGuests ?? 1}
                    max={10000}
                    step={1}
                    value={guestCount}
                    onChange={(event) => setGuestCount(event.target.value)}
                    className={inputClassName}
                  />
                  <span className="block text-xs font-normal text-[var(--feastora-muted)]">
                    Minimum {cateringPackage?.minimumGuests} guests
                  </span>
                </label>
                <label className="block space-y-2 text-sm font-semibold text-[var(--feastora-ink-soft)]">
                  Event location
                  <input
                    required
                    maxLength={200}
                    value={eventLocation}
                    onChange={(event) => setEventLocation(event.target.value)}
                    placeholder="Venue, area, city"
                    className={inputClassName}
                  />
                </label>
              </div>

              <label className="block space-y-2 text-sm font-semibold text-[var(--feastora-ink-soft)]">
                Notes for the caterer
                <textarea
                  maxLength={1000}
                  rows={4}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Share dietary needs or other event details"
                  className={`${inputClassName} h-auto resize-y py-3`}
                />
              </label>

              <button
                type="submit"
                disabled={isSubmitting || !cateringPackage}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--feastora-accent)] px-6 text-sm font-semibold text-[var(--feastora-night)] shadow-[0_12px_30px_rgba(255,107,87,0.2)] transition hover:-translate-y-0.5 hover:bg-[var(--feastora-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Sending request...
                  </>
                ) : (
                  <>
                    Send booking request
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          )}
        </section>

        <aside className="h-fit rounded-3xl border border-[#eee5d7] bg-[#fffaf0] p-6">
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--feastora-accent-deep)] uppercase">
            Before you book
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--feastora-ink-soft)]">
            <li>Booking requests are reviewed by the catering manager.</li>
            <li>You can follow event progress from your customer dashboard.</li>
            <li>Payment is requested only after the event is complete.</li>
          </ul>
        </aside>
      </div>
    </main>
  )
}

const inputClassName =
  "h-12 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm font-normal text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/15"

function getMinimumDateTime() {
  const minimum = new Date(Date.now() + 60 * 60 * 1000)
  minimum.setMinutes(minimum.getMinutes() - minimum.getTimezoneOffset())
  return minimum.toISOString().slice(0, 16)
}
