export const SAVED_PACKAGES_KEY = "feastora:saved-packages"
export const PENDING_SAVE_KEY = "feastora:pending-save-package"
export const SAVED_PACKAGES_EVENT = "feastora:saved-packages-changed"

export function getSavedPackageIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(SAVED_PACKAGES_KEY) ?? "[]"
    )
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : []
  } catch {
    return []
  }
}

export function setSavedPackageIds(ids: string[]) {
  const previous = getSavedPackageIds()
  const changed =
    previous.length !== ids.length ||
    previous.some((id, index) => id !== ids[index])

  try {
    window.localStorage.setItem(SAVED_PACKAGES_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage errors; the toggle still works for this visit.
  }

  if (changed) {
    window.dispatchEvent(
      new CustomEvent<string[]>(SAVED_PACKAGES_EVENT, { detail: ids })
    )
  }
}

export function addSavedPackageId(id: string) {
  const current = getSavedPackageIds()
  if (!current.includes(id)) {
    setSavedPackageIds([...current, id])
  }
}

export function getPendingSaveId(): string | null {
  try {
    return window.sessionStorage.getItem(PENDING_SAVE_KEY)
  } catch {
    return null
  }
}

export function setPendingSaveId(id: string) {
  try {
    window.sessionStorage.setItem(PENDING_SAVE_KEY, id)
  } catch {
    // Ignore storage errors.
  }
}

export function clearPendingSaveId() {
  try {
    window.sessionStorage.removeItem(PENDING_SAVE_KEY)
  } catch {
    // Ignore storage errors.
  }
}
