import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

const categories = [
  {
    name: "Weddings",
    description: "Make the big day unforgettable",
    image: "/images/hero/weddings.jpg",
    slug: "Wedding Catering",
  },
  {
    name: "Birthdays",
    description: "Celebrate another year together",
    image: "/images/hero/birthday.jpg",
    slug: "Birthday Catering",
  },
  {
    name: "Corporate",
    description: "Bring people together at work",
    image: "/images/hero/corporate.jpg",
    slug: "Corporate Catering",
  },
  {
    name: "Outdoor",
    description: "Take your gathering outside",
    image: "/images/hero/outdoor.jpg",
    slug: "Outdoor Catering",
  },
  {
    name: "Family",
    description: "Share a meal with your favorite people",
    image: "/images/hero/family.jpg",
    slug: "Family Gathering",
  },
]

export function PopularCategories() {
  return (
    <section
      aria-labelledby="popular-categories-title"
      className="bg-white py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
              Find your occasion
            </p>
            <h2
              id="popular-categories-title"
              className="mt-3 font-serif text-4xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-5xl"
            >
              Popular categories
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#667067] sm:text-base sm:leading-7">
              Whatever brings everyone together, find a menu to make it
              memorable.
            </p>
          </div>
          <Link
            href="/packages"
            className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#273b2f] transition-colors hover:text-[#956019]"
          >
            View all catering
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 lg:gap-5">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/packages?category=${encodeURIComponent(category.slug)}`}
              aria-label={`Explore ${category.name} catering`}
              className="group relative isolate h-[220px] overflow-hidden rounded-[22px] bg-[var(--feastora-ink)] last:col-span-2 focus-visible:ring-4 focus-visible:ring-[var(--feastora-accent)]/60 focus-visible:outline-none sm:h-[270px] sm:last:col-span-1 lg:h-[330px]"
            >
              <Image
                src={category.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--feastora-night)]/90 via-[var(--feastora-night)]/15 to-transparent transition-colors duration-300 group-hover:from-[var(--feastora-night)]/95" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <p className="text-[10px] font-semibold tracking-[0.15em] text-[#ffc45f] uppercase">
                  Feastora occasions
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold sm:text-2xl">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs leading-5 text-white/80 sm:text-sm">
                  {category.description}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="absolute top-3 right-3 flex size-9 translate-y-1 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
              >
                <ArrowRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
