"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

import { AuthPageLayout } from "@/components/shared/auth/auth-page-layout"
import { GoogleAuthButton } from "@/components/shared/auth/google-auth-button"
import { Button } from "@/components/shared/ui/button"
import { authClient } from "@/lib/shared/auth-client"
import { getSafeCallbackUrl } from "@/lib/shared/safe-callback-url"

const fieldClassName =
  "h-12 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60"

export default function SignupPage() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isSessionPending && session?.user) {
      router.replace(getCurrentCallbackUrl())
    }
  }, [isSessionPending, router, session?.user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!event.currentTarget.checkValidity()) {
      const invalidField =
        event.currentTarget.querySelector<HTMLInputElement>(":invalid")
      toast.error(
        invalidField?.validationMessage ?? "Please check your details."
      )
      return
    }

    if (!name.trim()) {
      toast.error("Please enter your full name.")
      return
    }

    if (password.length < 8) {
      toast.error("Your password must be at least 8 characters.")
      return
    }

    if (password.length > 128) {
      toast.error("Your password cannot be longer than 128 characters.")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Your passwords do not match.")
      return
    }

    setIsSubmitting(true)
    const callbackURL = getCurrentCallbackUrl()

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        callbackURL: `/login?callbackURL=${encodeURIComponent(callbackURL)}`,
      })

      if (error) {
        toast.error(
          error.message ?? "We could not create your account. Please try again."
        )
        return
      }

      toast.success("Account created successfully. Please sign in.")
      router.replace(`/login?callbackURL=${encodeURIComponent(callbackURL)}`)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "We could not create your account. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSessionPending || session?.user) {
    return (
      <main
        role="status"
        className="grid min-h-screen place-items-center bg-[var(--feastora-night)] px-5 pt-24 text-sm text-[var(--feastora-white)]/75"
      >
        Checking your account...
      </main>
    )
  }

  return (
    <AuthPageLayout
      image="/images/hero/family.jpg"
      eyebrow="Start planning"
      title="Create your account"
      description="Join Feastora and make your next event deliciously easy."
    >
      <form noValidate className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label
            htmlFor="signup-name"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClassName}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="signup-email"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClassName}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="signup-password"
              className="text-sm font-medium text-[var(--feastora-ink-soft)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${fieldClassName} pr-12`}
                minLength={8}
                maxLength={128}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#667067] transition-colors hover:text-[var(--feastora-ink-soft)]"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="signup-confirm-password"
              className="text-sm font-medium text-[var(--feastora-ink-soft)]"
            >
              Confirm password
            </label>
            <div className="relative">
              <input
                id="signup-confirm-password"
                name="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={`${fieldClassName} pr-12`}
                maxLength={128}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#667067] transition-colors hover:text-[var(--feastora-ink-soft)]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full bg-[var(--feastora-accent)] text-sm font-semibold text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)] disabled:opacity-60"
        >
          {isSubmitting ? "Creating your account..." : "Create account"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4 text-xs font-medium tracking-wide text-[var(--feastora-muted)] uppercase">
        <span className="h-px flex-1 bg-[#e6e0d5]" />
        or sign up with
        <span className="h-px flex-1 bg-[#e6e0d5]" />
      </div>
      <GoogleAuthButton />

      <p className="mt-6 text-center text-sm text-[#667067]">
        Already have an account?{" "}
        <Link
          href="/login"
          onClick={(event) => {
            const callbackURL = getCurrentCallbackUrl()
            if (callbackURL !== "/") {
              event.preventDefault()
              router.push(
                `/login?callbackURL=${encodeURIComponent(callbackURL)}`
              )
            }
          }}
          className="font-semibold text-[var(--feastora-accent-deep)] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
      <p className="mt-5 text-center text-xs leading-5 text-[var(--feastora-muted)]">
        By creating an account, you agree to our{" "}
        <Link
          href="/terms"
          className="underline underline-offset-2 hover:text-[var(--feastora-mint)]"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="underline underline-offset-2 hover:text-[var(--feastora-mint)]"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </AuthPageLayout>
  )
}

function getCurrentCallbackUrl() {
  return getSafeCallbackUrl(
    new URLSearchParams(window.location.search).get("callbackURL"),
    window.location.origin
  )
}
