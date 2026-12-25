export function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading platform overview"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="h-[144px] animate-pulse rounded-[20px] bg-[var(--feastora-night)]/18" />
        {[0, 1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-[144px] animate-pulse rounded-[20px] border border-[var(--feastora-border)] bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded-full bg-[var(--feastora-paper-soft)]" />
              <div className="size-9 rounded-xl bg-[var(--feastora-paper-soft)]" />
            </div>
            <div className="mt-7 h-8 w-20 rounded-lg bg-[var(--feastora-paper-soft)]" />
            <div className="mt-3 h-2.5 w-32 rounded-full bg-[var(--feastora-paper-soft)]" />
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
        <div className="h-[370px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[370px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="h-[330px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
        <div className="h-[330px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
      </div>

      <div className="h-[290px] animate-pulse rounded-[22px] border border-[var(--feastora-border)] bg-white" />
    </div>
  )
}
