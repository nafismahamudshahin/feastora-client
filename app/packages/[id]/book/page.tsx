import { BookPackageForm } from "@/components/customer/book-package-form"

type BookPackagePageProps = {
  params: Promise<{ id: string }>
}

export default async function BookPackagePage({
  params,
}: BookPackagePageProps) {
  const { id } = await params
  return <BookPackageForm key={id} packageId={id} />
}
