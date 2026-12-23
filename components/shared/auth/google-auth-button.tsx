"use client"

import { useState } from "react"

import { Button } from "@/components/shared/ui/button"
import { authClient } from "@/lib/shared/auth-client"
import { getSafeCallbackUrl } from "@/lib/shared/safe-callback-url"

type GoogleAuthButtonProps = {
  callbackURL?: string
}

export function GoogleAuthButton({ callbackURL }: GoogleAuthButtonProps) {
  const [errorMessage, setErrorMessage] = useState("")
  const [isConnecting, setIsConnecting] = useState(false)

  async function handleGoogleSignIn() {
    setErrorMessage("")
    setIsConnecting(true)

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL:
          callbackURL ??
          getSafeCallbackUrl(
            new URLSearchParams(window.location.search).get("callbackURL"),
            window.location.origin
          ),
      })

      if (error) {
        setErrorMessage(
          error.message ?? "Google sign-in is unavailable. Please try again."
        )
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Google sign-in is unavailable. Please try again."
      )
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        disabled={isConnecting}
        aria-busy={isConnecting}
        onClick={handleGoogleSignIn}
        className="group h-12 w-full rounded-2xl border-[#e4e6e1] bg-white text-sm font-semibold text-[var(--feastora-ink-soft)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--feastora-accent)] hover:bg-[var(--feastora-accent)] hover:text-[var(--feastora-ink)] hover:shadow-[0_10px_28px_rgba(23,35,27,0.18)] focus-visible:ring-[var(--feastora-accent)]/40 active:translate-y-0 disabled:translate-y-0 disabled:opacity-60"
      >
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-full bg-[#f5f8ff] font-sans text-base font-bold text-[#4285f4] ring-1 ring-[#e8edf7] transition-transform group-hover:scale-105"
        >
          G
        </span>
        <span>
          {isConnecting ? "Connecting to Google..." : "Continue with Google"}
        </span>
      </Button>
      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
        >
          {errorMessage}
        </p>
      )}
    </div>
  )
}
