import { Utensils } from "lucide-react"

export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Loading Feastora"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--feastora-night)] text-white"
    >
      <span className="relative flex size-16 items-center justify-center rounded-full bg-[var(--feastora-accent)] text-[var(--feastora-night)] shadow-[0_14px_40px_rgba(255,107,87,0.35)]">
        <span className="absolute inset-0 animate-ping rounded-full bg-[var(--feastora-accent)]/35 motion-reduce:hidden" />
        <Utensils className="relative size-7" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium tracking-wide text-white/75">
        Preparing Feastora...
      </p>
    </main>
  )
}
