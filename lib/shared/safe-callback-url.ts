export function getSafeCallbackUrl(
  callbackUrl: string | null | undefined,
  origin: string
) {
  if (!callbackUrl) return "/"

  try {
    const target = new URL(callbackUrl, origin)
    if (target.origin !== origin) return "/"
    return `${target.pathname}${target.search}${target.hash}`
  } catch {
    return "/"
  }
}
