"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  ImagePlus,
  LoaderCircle,
  MapPin,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import { CompanyReviewSection } from "@/components/customer/company-review"
import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { authClient } from "@/lib/shared/auth-client"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { getProfileCompletion } from "@/lib/shared/profile-completion"

const fieldClassName =
  "h-12 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm text-[var(--feastora-ink)] shadow-[0_1px_2px_rgba(24,35,28,0.03)] outline-none transition placeholder:text-[var(--feastora-muted)] hover:border-[var(--feastora-border)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/15 disabled:cursor-not-allowed disabled:opacity-60"

export function SharedProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  useEffect(() => {
    if (!isPending && !user) router.replace("/login")
  }, [isPending, router, user])

  if (isPending || !user) {
    return (
      <div
        role="status"
        className="grid min-h-[50vh] place-items-center text-sm text-[var(--feastora-muted)]"
      >
        Loading your profile...
      </div>
    )
  }

  return <ProfileEditor key={user.id} user={user} />
}

type ProfileUser = NonNullable<
  ReturnType<typeof authClient.useSession>["data"]
>["user"]

function ProfileEditor({ user }: { user: ProfileUser }) {
  const { refetch } = authClient.useSession()
  const isManager = user.role === "manager"
  const [name, setName] = useState(user.name)
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber ?? "")
  const [location, setLocation] = useState(user.location ?? "")
  const [bio, setBio] = useState(user.bio ?? "")
  const [image, setImage] = useState(user.image ?? "")
  const [businessName, setBusinessName] = useState(user.businessName ?? "")
  const [businessAddress, setBusinessAddress] = useState(
    user.businessAddress ?? ""
  )
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const imagePreviewUrl = getSafeProfileImageUrl(image)
  const profileInitial =
    (isManager && businessName.trim() ? businessName : name)
      .trim()
      .charAt(0)
      .toUpperCase() || "F"
  const profileProgress = getProfileCompletion({
    name,
    image,
    phoneNumber,
    location,
    bio,
  }).percentage

  function cancelEditing() {
    setName(user.name)
    setPhoneNumber(user.phoneNumber ?? "")
    setLocation(user.location ?? "")
    setBio(user.bio ?? "")
    setImage(user.image ?? "")
    setBusinessName(user.businessName ?? "")
    setBusinessAddress(user.businessAddress ?? "")
    setIsEditing(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!name.trim()) {
      toast.error("Please enter your name.")
      return
    }

    if (image.trim() && !imagePreviewUrl) {
      toast.error("Enter a valid HTTP or HTTPS image link.")
      return
    }

    setIsSaving(true)

    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        location: location.trim(),
        bio: bio.trim(),
        image: image.trim() || null,
        ...(isManager
          ? {
              businessName: businessName.trim(),
              businessAddress: businessAddress.trim(),
            }
          : {}),
      })

      if (error) {
        toast.error(error.message ?? "We could not update your profile.")
        return
      }

      await refetch()
      setIsEditing(false)
      toast.success("Your profile has been updated.")
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "We could not update your profile. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="relative isolate overflow-hidden rounded-[28px] bg-[var(--feastora-night)] p-5 text-[var(--feastora-white)] shadow-[0_24px_70px_rgba(16,24,39,0.18)] sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(ellipse_at_50%_-20%,rgba(255,107,87,0.2),transparent_65%),linear-gradient(180deg,rgba(24,44,32,0.72),transparent)]"
      />
      <div className="mx-auto w-full max-w-[1280px]">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/70 transition hover:border-[var(--feastora-accent)]/40 hover:bg-white/[0.08] hover:text-[var(--feastora-accent)]"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            Back to dashboard
          </Link>
          <div className="mt-9 sm:mt-11">
            <p className="text-xs font-bold tracking-[0.2em] text-[var(--feastora-accent)] uppercase">
              {isManager ? "Catering partner profile" : "Your account"}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Make yourself{" "}
              <span className="text-[var(--feastora-accent)]">at home.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-base">
              {isManager
                ? "Keep your personal contact details and public catering business profile up to date."
                : "A few personal details help make every Feastora experience feel like yours."}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: prefersReducedMotion ? 0 : 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-9 grid items-start gap-5 lg:grid-cols-[330px_minmax(0,1fr)] lg:gap-6"
        >
          <aside className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-[var(--feastora-deep)] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-[radial-gradient(ellipse_at_20%_0%,rgba(255,107,87,0.2),transparent_60%),linear-gradient(180deg,rgba(255,255,255,0.04),transparent)]"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-[0.18em] text-white/45 uppercase">
                Member card
              </span>
              <UserRound className="size-4 text-[var(--feastora-accent)]" />
            </div>
            <div className="mt-7 flex flex-col items-center text-center">
              <ProfileAvatar
                imageUrl={imagePreviewUrl}
                initial={profileInitial}
                className="size-28 border-[5px] border-[var(--feastora-deep-soft)] text-4xl shadow-[0_12px_32px_rgba(0,0,0,0.32)] ring-1 ring-white/15"
              />
              <h2 className="mt-5 max-w-full truncate font-serif text-2xl font-semibold tracking-[-0.03em] text-[var(--feastora-accent-tint)]">
                {(isManager && businessName.trim()) || name.trim() || "Your name"}
              </h2>
              {isManager && businessName.trim() && (
                <p className="mt-0.5 text-xs text-white/60">{name.trim()}</p>
              )}
              <p className="mt-1 max-w-full truncate text-sm text-white/50">
                {user.email}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-300/[0.08] px-3 py-1.5 text-[11px] font-semibold text-emerald-100/90">
                <BadgeCheck className="size-3.5" />
                {user.emailVerified ? "Verified account" : "Email not verified"}
              </span>
            </div>
            <div className="mt-8 rounded-2xl border border-white/[0.08] bg-black/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-white/80">
                  Profile completeness
                </p>
                <span className="text-xs font-bold text-[var(--feastora-accent)] tabular-nums">
                  {profileProgress}%
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--feastora-accent)] to-[var(--feastora-accent-bright)]"
                  initial={false}
                  animate={{ width: `${profileProgress}%` }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
              </div>
              <p className="mt-3 text-[11px] leading-5 text-white/40">
                Add your details to make your profile feel complete.
              </p>
            </div>
            <div className="mt-4 flex gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--feastora-accent)]" />
              <div>
                <p className="text-xs font-semibold text-white/80">
                  Your details, your control
                </p>
                <p className="mt-1 text-[11px] leading-5 text-white/45">
                  Your personal information stays connected to your account.
                </p>
              </div>
            </div>
          </aside>

          <section className="overflow-hidden rounded-[28px] border border-[#ffffff]/70 bg-[var(--feastora-paper)] text-[var(--feastora-ink)] shadow-[0_24px_70px_rgba(0,0,0,0.2)]">
            <div className="border-b border-[var(--feastora-border)] px-6 py-6 sm:px-9 sm:py-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--feastora-accent-deep)] uppercase">
                    {isEditing ? "Edit profile" : "Profile details"}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                    {isEditing
                      ? "Update your details"
                      : isManager
                        ? "Personal & business information"
                        : "Personal information"}
                  </h2>
                  <p className="mt-1.5 text-sm leading-5 text-[var(--feastora-muted)]">
                    {isEditing
                      ? "Make your changes, then save when you're ready."
                      : isManager
                        ? "Business name and address are shown publicly on your packages."
                        : "Your personal details, all in one place."}
                  </p>
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm font-semibold text-[#26352a] shadow-sm transition hover:border-[#d3a656] hover:bg-[var(--feastora-accent-tint)] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/25 focus-visible:outline-none sm:self-center"
                  >
                    <Pencil className="size-3.5" />
                    Edit profile
                  </button>
                )}
              </div>
            </div>

            {isEditing ? (
              <form
                className="space-y-7 px-6 py-6 sm:px-9 sm:py-8"
                onSubmit={handleSubmit}
              >
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <ImagePlus className="size-4 text-[var(--feastora-accent-deep)]" />
                    <h3 className="text-sm font-semibold text-[#26352a]">
                      {isManager ? "Profile / business photo" : "Profile photo"}
                    </h3>
                  </div>
                  <div className="flex flex-col gap-4 rounded-2xl border border-[var(--feastora-border)] bg-white p-4 sm:flex-row sm:items-center">
                    <ProfileAvatar
                      imageUrl={imagePreviewUrl}
                      initial={profileInitial}
                      className="size-16 border-2 border-[var(--feastora-paper-soft)] text-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="profile-image"
                        className="mb-2 block text-xs font-semibold text-[var(--feastora-muted)]"
                      >
                        Paste an image URL
                      </label>
                      <input
                        id="profile-image"
                        type="url"
                        inputMode="url"
                        placeholder="https://example.com/your-photo.jpg"
                        value={image}
                        onChange={(event) => setImage(event.target.value)}
                        className={fieldClassName}
                        disabled={isSaving}
                      />
                      <p className="mt-2 text-[11px] leading-5 text-[var(--feastora-muted)]">
                        Use a direct HTTP or HTTPS image link. Preview updates
                        instantly.
                      </p>
                    </div>
                  </div>
                </div>

                {isManager && (
                  <div className="grid gap-x-4 gap-y-5 rounded-2xl border border-[var(--feastora-border)] bg-white p-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor="profile-business-name"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-muted)]"
                      >
                        <Building2 className="size-3.5" />
                        Catering business name
                      </label>
                      <input
                        id="profile-business-name"
                        placeholder="e.g. Royal Dawat Catering"
                        value={businessName}
                        onChange={(event) => setBusinessName(event.target.value)}
                        className={fieldClassName}
                        maxLength={120}
                        disabled={isSaving}
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="profile-business-address"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-muted)]"
                      >
                        <MapPin className="size-3.5" />
                        Business kitchen / office address
                      </label>
                      <input
                        id="profile-business-address"
                        placeholder="e.g. House 14, Road 7, Dhanmondi, Dhaka"
                        value={businessAddress}
                        onChange={(event) =>
                          setBusinessAddress(event.target.value)
                        }
                        className={fieldClassName}
                        maxLength={200}
                        disabled={isSaving}
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="profile-name"
                      className="text-xs font-semibold text-[var(--feastora-muted)]"
                    >
                      Full name
                    </label>
                    <input
                      id="profile-name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className={fieldClassName}
                      maxLength={100}
                      required
                      disabled={isSaving}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="profile-email"
                      className="text-xs font-semibold text-[var(--feastora-muted)]"
                    >
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={user.email}
                      className={`${fieldClassName} bg-[var(--feastora-paper-soft)] text-[var(--feastora-muted)]`}
                      disabled
                      readOnly
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="profile-phone"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-muted)]"
                    >
                      <Phone className="size-3.5" />
                      Phone number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Add your phone number"
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      className={fieldClassName}
                      maxLength={30}
                      disabled={isSaving}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="profile-location"
                      className="flex items-center gap-1.5 text-xs font-semibold text-[var(--feastora-muted)]"
                    >
                      <MapPin className="size-3.5" />
                      Location
                    </label>
                    <input
                      id="profile-location"
                      autoComplete="address-level2"
                      placeholder="City, country"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      className={fieldClassName}
                      maxLength={100}
                      disabled={isSaving}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <label
                      htmlFor="profile-bio"
                      className="text-xs font-semibold text-[var(--feastora-muted)]"
                    >
                      {isManager
                        ? "Business description"
                        : "A little about you"}
                    </label>
                    <span className="text-[11px] text-[var(--feastora-muted)] tabular-nums">
                      {bio.length} / 300
                    </span>
                  </div>
                  <textarea
                    id="profile-bio"
                    rows={4}
                    placeholder={
                      isManager
                        ? "Share your catering specialties, experience, and event styles..."
                        : "Tell us what makes a gathering special to you..."
                    }
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    className="w-full resize-y rounded-xl border border-[var(--feastora-border)] bg-white px-4 py-3 text-sm leading-6 text-[var(--feastora-ink)] shadow-[0_1px_2px_rgba(24,35,28,0.03)] transition outline-none placeholder:text-[var(--feastora-muted)] hover:border-[var(--feastora-border)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/15 disabled:cursor-not-allowed disabled:opacity-60"
                    maxLength={300}
                    disabled={isSaving}
                  />
                </div>

                <div className="flex flex-col-reverse gap-4 border-t border-[var(--feastora-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-5 text-[var(--feastora-muted)]">
                    Unsaved edits are discarded when you cancel.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={isSaving}
                      className="inline-flex h-12 items-center justify-center rounded-xl border border-[var(--feastora-border)] bg-white px-5 text-sm font-semibold text-[#586158] transition hover:bg-[var(--feastora-paper-soft)] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--feastora-ink)] px-6 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(23,42,32,0.16)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#244332] focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/30 focus-visible:outline-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <LoaderCircle
                            className={`size-4 ${prefersReducedMotion ? "" : "animate-spin"}`}
                          />
                          Saving changes
                        </>
                      ) : (
                        <>
                          <Save className="size-4" />
                          Save changes
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="space-y-5 px-6 py-6 sm:px-9 sm:py-8">
                <div className="grid gap-3 sm:grid-cols-2">
                  {isManager && (
                    <>
                      <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                          <Building2 className="size-3" />
                          Business name
                        </p>
                        <p className="mt-2 text-sm font-semibold break-words text-[#26352a]">
                          {user.businessName || "Not added yet"}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                        <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                          <MapPin className="size-3" />
                          Business address
                        </p>
                        <p className="mt-2 text-sm font-semibold break-words text-[#26352a]">
                          {user.businessAddress || "Not added yet"}
                        </p>
                      </div>
                    </>
                  )}
                  <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                      Full name
                    </p>
                    <p className="mt-2 text-sm font-semibold break-words text-[#26352a]">
                      {user.name || "Not added yet"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                      Email address
                    </p>
                    <p className="mt-2 text-sm font-semibold break-all text-[#26352a]">
                      {user.email}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                      <Phone className="size-3" />
                      Phone number
                    </p>
                    <p className="mt-2 text-sm font-semibold break-words text-[#26352a]">
                      {user.phoneNumber || "Not added yet"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                      <MapPin className="size-3" />
                      Location
                    </p>
                    <p className="mt-2 text-sm font-semibold break-words text-[#26352a]">
                      {user.location || "Not added yet"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-4 sm:col-span-2">
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[var(--feastora-muted)] uppercase">
                      {isManager ? "Business description" : "About you"}
                    </p>
                    <p className="mt-2 min-h-6 text-sm leading-6 whitespace-pre-wrap text-[var(--feastora-ink-soft)]">
                      {user.bio ||
                        (isManager
                          ? "Add a short description of your catering services."
                          : "Add a short introduction to your profile.")}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl border border-[#ecd9b5] bg-[var(--feastora-accent-tint)] p-4">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[var(--feastora-accent-deep)]" />
                  <p className="text-xs leading-5 text-[var(--feastora-muted)]">
                    Your email is managed by your sign-in method. Other profile
                    details can be changed anytime.
                  </p>
                </div>
              </div>
            )}
          </section>
        </motion.div>

        {user.role === "customer" && (
          <div className="mt-6">
            <CompanyReviewSection />
          </div>
        )}
      </div>
    </section>
  )
}
