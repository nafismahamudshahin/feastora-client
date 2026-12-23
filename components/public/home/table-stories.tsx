import { Star } from "lucide-react"

const stories = [
  {
    quote:
      "We booked 300 plates for our wedding in one evening. Pricing was clear and nothing changed on the day.",
    event: "Wedding, Dhaka",
    avatar: "S",
    accent: "bg-[#f8ded2]",
  },
  {
    quote:
      "Paying after the event made the decision easy. The team delivered on time and the food was hot.",
    event: "Corporate lunch, Mymensingh",
    avatar: "C",
    accent: "bg-[#dce8d9]",
  },
  {
    quote:
      "I could see every dish before I booked. The assistant matched our budget to the right package.",
    event: "Birthday party",
    avatar: "B",
    accent: "bg-[#f8e9c9]",
  },
]

export function TableStories() {
  return (
    <section
      aria-labelledby="table-stories-title"
      className="bg-[#fbf6ec] py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1640px] px-5 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[var(--feastora-accent-deep)] uppercase">
            At the table
          </p>
          <h2
            id="table-stories-title"
            className="mt-3 font-serif text-4xl leading-tight font-semibold tracking-[-0.04em] text-[var(--feastora-ink)] sm:text-5xl"
          >
            Good food. Good stories.
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:mt-14 md:grid-cols-3">
          {stories.map((story) => (
            <article
              key={story.event}
              className="rounded-[24px] border border-[#e9e0d1] bg-white p-6 shadow-[0_12px_35px_rgba(27,39,30,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(27,39,30,0.08)] sm:p-8"
            >
              <div
                role="img"
                aria-label="5 out of 5 stars"
                className="flex gap-1 text-[var(--feastora-accent)]"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    aria-hidden="true"
                    className="size-4 fill-current"
                  />
                ))}
              </div>
              <blockquote className="mt-5 font-serif text-lg leading-7 text-[var(--feastora-ink-soft)] sm:text-xl sm:leading-8">
                “{story.quote}”
              </blockquote>
              <div className="mt-7 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`flex size-11 items-center justify-center rounded-full ${story.accent} font-serif text-lg font-semibold text-[var(--feastora-ink-soft)]`}
                >
                  {story.avatar}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--feastora-ink-soft)]">
                    Sample customer
                  </p>
                  <p className="mt-0.5 text-sm text-[#667067]">{story.event}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
