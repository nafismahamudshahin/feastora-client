export type PublicPackageMenuItem = {
  name: string
  category: string
  description: string
  imageUrl?: string
}

export type PublicPackageManager = {
  name: string
  image: string | null
  location: string | null
  bio: string | null
  phoneNumber: string | null
}

export type PublicCateringPackage = {
  id: string
  name: string
  category: string
  description: string
  imageUrl?: string
  imageUrls?: string[]
  pricePerPerson: number
  minimumGuests: number
  menuItems: PublicPackageMenuItem[]
  manager?: PublicPackageManager
  updatedAt: string
  isTemporaryDemo?: boolean
}
