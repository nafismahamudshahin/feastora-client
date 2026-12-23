import { ManagerEditPackagePage } from "@/components/manager/dashboard/manager-pages"

export default async function EditManagerPackage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ManagerEditPackagePage packageId={id} />
}
