import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"

export type ProfileCompletionFields = {
  name?: string | null
  image?: string | null
  phoneNumber?: string | null
  location?: string | null
  bio?: string | null
}

export function getProfileCompletion(fields: ProfileCompletionFields) {
  const completedFields = [
    fields.name?.trim(),
    getSafeProfileImageUrl(fields.image),
    fields.phoneNumber?.trim(),
    fields.location?.trim(),
    fields.bio?.trim(),
  ].filter(Boolean).length

  return {
    completedFields,
    totalFields: 5,
    percentage: Math.round((completedFields / 5) * 100),
    isComplete: completedFields === 5,
  }
}
