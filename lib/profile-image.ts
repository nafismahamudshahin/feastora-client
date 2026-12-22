export function getSafeProfileImageUrl(
  imageUrl?: string | null
): string | null {
  if (!imageUrl?.trim()) return null

  try {
    const url = new URL(imageUrl.trim())
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null
  } catch {
    return null
  }
}
