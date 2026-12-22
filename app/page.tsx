import { HomeHero } from "@/components/home/home-hero"
import { HowFeastoraWorks } from "@/components/home/how-feastora-works"
import { PartnerCta } from "@/components/home/partner-cta"
import { PopularCategories } from "@/components/home/popular-categories"
import { TableStories } from "@/components/home/table-stories"
import { WhyChooseFeastora } from "@/components/home/why-choose-feastora"

export default function Page() {
  return (
    <>
      <HomeHero />
      <PopularCategories />
      <HowFeastoraWorks />
      <WhyChooseFeastora />
      <TableStories />
      <PartnerCta />
    </>
  )
}
