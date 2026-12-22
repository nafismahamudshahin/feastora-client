"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ImagePlus } from "lucide-react"
import { toast } from "sonner"

import { ProfileAvatar } from "@/components/shared/profile-avatar"
import { authClient } from "@/lib/auth-client"
import { getSafeProfileImageUrl } from "@/lib/profile-image"

export default function ProfilePage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  useEffect(() => {
    if (!isPending && !user) router.replace("/login")
  }, [isPending, router, user])

  if (isPending || !user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-[#101c16] px-5 pt-24 text-sm text-[#fbf4e8]/75"
      >
        Loading your profile...
      </main>
    )
  }

  return <ProfileEditor key={user.id} user={user} />
}

type ProfileUser = NonNullable<
  ReturnType<typeof authClient.useSession>["data"]
>["user"]

function ProfileEditor({ user }: { user: ProfileUser }) {
  const { refetch } = authClient.useSession()
  const [name, setName] = useState(user.name)
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber ?? "")
  const [location, setLocation] = useState(user.location ?? "")
  const [bio, setBio] = useState(user.bio ?? "")
  const [image, setImage] = useState(user.image ?? "")
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!name.trim()) {
      toast.error("Please enter your name.")
      return
    }

    if (image.trim() && !getSafeProfileImageUrl(image)) {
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
      })

      if (error) {
        toast.error(error.message ?? "We could not update your profile.")
        return
      }

      await refetch()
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

  const imagePreviewUrl = getSafeProfileImageUrl(image)
  const profileInitial = name.trim().charAt(0).toUpperCase() || "F"

  return (
    <main className="min-h-screen bg-[#101c16] px-5 pt-36 pb-24 text-[#fbf4e8]">
      <section className="mx-auto max-w-3xl">
        <p className="text-xs font-bold tracking-[0.18em] text-[#f3a935] uppercase">
          Your account
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
          Edit your profile
        </h1>
        <form
          className="mt-8 space-y-5 rounded-3xl border border-white/10 bg-[#17251d] p-7 shadow-2xl sm:p-10"
          onSubmit={handleSubmit}
        >
          <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <ProfileAvatar
              imageUrl={imagePreviewUrl}
              initial={profileInitial}
              className="size-16 border-2 border-white/15 text-xl"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <label
                htmlFor="profile-image"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <ImagePlus className="size-4 text-[#f3a935]" />
                Profile photo URL
              </label>
              <input
                id="profile-image"
                type="url"
                inputMode="url"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm outline-none focus:border-[#f3a935]"
                disabled={isSaving}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="profile-name" className="text-sm font-medium">
              Full name
            </label>
            <input
              id="profile-name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm outline-none focus:border-[#f3a935]"
              maxLength={100}
              required
              disabled={isSaving}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="profile-email" className="text-sm font-medium">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm text-white/55"
              disabled
              readOnly
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="profile-phone" className="text-sm font-medium">
                Phone number
              </label>
              <input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
                placeholder="Add your phone number"
                className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm outline-none focus:border-[#f3a935]"
                maxLength={30}
                disabled={isSaving}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="profile-location" className="text-sm font-medium">
                Location
              </label>
              <input
                id="profile-location"
                autoComplete="address-level2"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City, country"
                className="h-12 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm outline-none focus:border-[#f3a935]"
                maxLength={100}
                disabled={isSaving}
              />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="profile-bio" className="text-sm font-medium">
                About you
              </label>
              <span className="text-xs text-white/45">{bio.length}/300</span>
            </div>
            <textarea
              id="profile-bio"
              rows={4}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Tell us a little about yourself..."
              className="w-full resize-y rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm leading-6 outline-none focus:border-[#f3a935]"
              maxLength={300}
              disabled={isSaving}
            />
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="h-12 rounded-xl bg-[#f3a935] px-6 text-sm font-semibold text-[#142019] transition hover:bg-[#ffc056] disabled:opacity-60"
          >
            {isSaving ? "Saving changes..." : "Save profile"}
          </button>
        </form>
      </section>
    </main>
  )
}
