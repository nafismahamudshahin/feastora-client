export type PublicCateringPackage = {
  id: string
  name: string
  category: string
  description: string
  imageUrl?: string
  pricePerPerson: number
  minimumGuests: number
  menuItems: {
    name: string
    category: string
    description: string
  }[]
  updatedAt: string
  isTemporaryDemo?: boolean
}
