"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"

import { AuthPageLayout } from "@/components/auth/auth-page-layout"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

const fieldClassName =
  "h-12 w-full rounded-xl border border-[#d9d4c9] bg-white px-4 text-sm text-[#18231c] outline-none transition focus:border-[#c98622] focus:ring-4 focus:ring-[#f3a935]/20 disabled:cursor-not-allowed disabled:opacity-60"

export default function SignupPage() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isSessionPending && session?.user) {
      router.replace("/")
    }
  }, [isSessionPending, router, session?.user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")

    if (!event.currentTarget.checkValidity()) {
      const invalidField =
        event.currentTarget.querySelector<HTMLInputElement>(":invalid")
      setErrorMessage(
        invalidField?.validationMessage ?? "Please check your details."
      )
      return
    }

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.")
      return
    }

    if (password.length < 8) {
      setErrorMessage("Your password must be at least 8 characters.")
      return
    }

    if (password.length > 128) {
      setErrorMessage("Your password cannot be longer than 128 characters.")
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.")
      return
    }

    setIsSubmitting(true)

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        callbackURL: "/",
      })

      if (error) {
        setErrorMessage(
          error.message ?? "We could not create your account. Please try again."
        )
        return
      }

      router.replace("/")
    } catch (error) {
      setErrorMessage(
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
        className="grid min-h-screen place-items-center bg-[#101c16] px-5 pt-24 text-sm text-[#fbf4e8]/75"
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
            className="text-sm font-medium text-[#27342b]"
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
            className="text-sm font-medium text-[#27342b]"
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
              className="text-sm font-medium text-[#27342b]"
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
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#667067] transition-colors hover:text-[#27342b]"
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
              className="text-sm font-medium text-[#27342b]"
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
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#667067] transition-colors hover:text-[#27342b]"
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
          className="h-12 w-full rounded-full bg-[#f3a935] text-sm font-semibold text-[#142019] hover:bg-[#ffc056] disabled:opacity-60"
        >
          {isSubmitting ? "Creating your account..." : "Create account"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4 text-xs font-medium tracking-wide text-[#8a918b] uppercase">
        <span className="h-px flex-1 bg-[#e6e0d5]" />
        or sign up with
        <span className="h-px flex-1 bg-[#e6e0d5]" />
      </div>
      <GoogleAuthButton />

      <p className="mt-6 text-center text-sm text-[#667067]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#8b5d17] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
      <p className="mt-5 text-center text-xs leading-5 text-[#8a918b]">
        By creating an account, you agree to our{" "}
        <Link
          href="/terms"
          className="underline underline-offset-2 hover:text-[#5f682f]"
        >
          Terms
        </Link>{" "}
        and{" "}
        <Link
          href="/privacy"
          className="underline underline-offset-2 hover:text-[#5f682f]"
        >
          Privacy Policy
        </Link>
        .
      </p>
    </AuthPageLayout>
  )
}
