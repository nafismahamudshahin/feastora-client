"use client"

import type { CSSProperties } from "react"
import { Toaster } from "sonner"

const toastTheme = {
  "--normal-bg":
    "linear-gradient(135deg, var(--feastora-deep), var(--feastora-night))",
  "--normal-border": "rgb(255 255 255 / 14%)",
  "--normal-text": "var(--feastora-white)",
  "--success-bg":
    "linear-gradient(135deg, #183b3a, var(--feastora-night))",
  "--success-border": "rgb(59 203 181 / 40%)",
  "--success-text": "var(--feastora-white)",
  "--info-bg":
    "linear-gradient(135deg, #2b2a42, var(--feastora-night))",
  "--info-border": "rgb(255 107 87 / 42%)",
  "--info-text": "var(--feastora-white)",
  "--error-bg":
    "linear-gradient(135deg, #3e242c, var(--feastora-night))",
  "--error-border": "rgb(255 107 87 / 45%)",
  "--error-text": "var(--feastora-white)",
} as CSSProperties

export function FeastoraToaster() {
  return (
    <Toaster
      position="bottom-right"
      richColors
      expand
      visibleToasts={4}
      closeButton
      offset={24}
      style={toastTheme}
      toastOptions={{
        duration: 4000,
        classNames: {
          toast: "feastora-toast",
          title: "feastora-toast__title",
          description: "feastora-toast__description",
          icon: "feastora-toast__icon",
          closeButton: "feastora-toast__close",
        },
      }}
    />
  )
}
