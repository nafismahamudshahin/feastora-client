import { CateringPackageDetails } from "@/components/public/packages/catering-package-details"

type PackageDetailsPageProps = {
  params: Promise<{ id: string }>
}

export default async function PackageDetailsPage({
  params,
}: PackageDetailsPageProps) {
  const { id } = await params
  return <CateringPackageDetails key={id} packageId={id} />
}
