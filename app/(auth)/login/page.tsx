"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { AuthPageLayout } from "@/components/shared/auth/auth-page-layout"
import { GoogleAuthButton } from "@/components/shared/auth/google-auth-button"
import { Button } from "@/components/shared/ui/button"
import { authClient } from "@/lib/shared/auth-client"
import { getSafeCallbackUrl } from "@/lib/shared/safe-callback-url"

const fieldClassName =
  "h-12 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-4 text-sm text-[var(--feastora-ink)] outline-none transition focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/20 disabled:cursor-not-allowed disabled:opacity-60"

export default function LoginPage() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isSessionPending && session?.user) {
      router.replace(getCurrentCallbackUrl())
    }
  }, [isSessionPending, router, session?.user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setIsSubmitting(true)
    const callbackURL = getCurrentCallbackUrl()

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        callbackURL,
      })

      if (error) {
        setErrorMessage(
          error.message ?? "We could not sign you in. Check your details."
        )
        return
      }

      toast.success("Welcome back to Feastora!")
      router.replace(callbackURL)
      router.refresh()
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We could not sign you in. Please try again."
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
      image="/images/hero/outdoor.jpg"
      eyebrow="Welcome back"
      title="Sign in to Feastora"
      description="Pick up where you left off and plan your next event."
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label
            htmlFor="login-email"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Email address
          </label>
          <input
            id="login-email"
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

        <div className="space-y-2">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-[var(--feastora-ink-soft)]"
          >
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldClassName}
            required
            disabled={isSubmitting}
          />
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
          >
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full bg-[var(--feastora-accent)] text-sm font-semibold text-[var(--feastora-ink)] hover:bg-[var(--feastora-accent-hover)] disabled:opacity-60"
        >
          {isSubmitting ? "Signing you in..." : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4 text-xs font-medium tracking-wide text-[var(--feastora-muted)] uppercase">
        <span className="h-px flex-1 bg-[#e6e0d5]" />
        or sign in with
        <span className="h-px flex-1 bg-[#e6e0d5]" />
      </div>
      <GoogleAuthButton />

      <p className="mt-6 text-center text-sm text-[#667067]">
        New to Feastora?{" "}
        <Link
          href="/signup"
          onClick={(event) => {
            const callbackURL = getCurrentCallbackUrl()
            if (callbackURL !== "/") {
              event.preventDefault()
              router.push(
                `/signup?callbackURL=${encodeURIComponent(callbackURL)}`
              )
            }
          }}
          className="font-semibold text-[var(--feastora-accent-deep)] underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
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
