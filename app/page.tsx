import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <main className="flex min-h-svh items-center justify-center px-6 text-center">
      <div className="flex max-w-xl flex-col items-center gap-5">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Welcome to Feastora
        </h1>
        <p className="text-lg text-muted-foreground">
          Discover delicious meals and make every table memorable.
        </p>
        <Button size="lg">Explore the menu</Button>
      </div>
    </main>
  )
}
