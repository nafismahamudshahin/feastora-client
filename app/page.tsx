import { HomeHero } from "@/components/public/home/home-hero"
import { HowFeastoraWorks } from "@/components/public/home/how-feastora-works"
import { PartnerCta } from "@/components/public/home/partner-cta"
import { PublicPackagesSection } from "@/components/public/packages/public-packages-section"
import { PopularCategories } from "@/components/public/home/popular-categories"
import { TableStories } from "@/components/public/home/table-stories"
import { WhyChooseFeastora } from "@/components/public/home/why-choose-feastora"

export default function Page() {
  return (
    <>
      <HomeHero />
      <PopularCategories />
      <PublicPackagesSection
        limit={4}
        title="A few packages to get you started"
        description="Explore recently updated catering menus for your next gathering."
      />
      <HowFeastoraWorks />
      <WhyChooseFeastora />
      <TableStories />
      <PartnerCta />
    </>
  )
}
