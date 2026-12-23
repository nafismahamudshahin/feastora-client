"use client"

import { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import {
  fetchSavedPackages,
  savePackage,
  unsavePackage,
} from "@/lib/customer/saved-packages-api"
import { authClient } from "@/lib/shared/auth-client"
import {
  getSavedPackageIds,
  SAVED_PACKAGES_EVENT,
  setPendingSaveId,
  setSavedPackageIds,
} from "@/lib/shared/saved-packages"

export function usePackageSave(packageId: string, packageName: string) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [isSaved, setIsSaved] = useState(false)

  useEffect(() => {
    const sync = () => setIsSaved(getSavedPackageIds().includes(packageId))
    const frame = window.requestAnimationFrame(sync)
    window.addEventListener(SAVED_PACKAGES_EVENT, sync)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener(SAVED_PACKAGES_EVENT, sync)
    }
  }, [packageId])

  useEffect(() => {
    if (isSessionPending || !session?.user) return
    const controller = new AbortController()
    fetchSavedPackages()
      .then((result) => {
        if (controller.signal.aborted) return
        setSavedPackageIds(result.packageIds)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [isSessionPending, session?.user])

  const toggleSave = useCallback(async () => {
    if (!isSessionPending && !session?.user) {
      setPendingSaveId(packageId)
      toast.info("Sign in to save this package", {
        description:
          "Log in and we'll add it to your favorites automatically.",
      })
      const { search, hash } = window.location
      const callback = `${pathname}${search}${hash}`
      router.push(`/login?callbackURL=${encodeURIComponent(callback)}`)
      return
    }

    if (isSessionPending) return

    const wasSaved = isSaved
    const previousIds = getSavedPackageIds()
    const next = wasSaved
      ? previousIds.filter((id) => id !== packageId)
      : [...new Set([...previousIds, packageId])]

    setSavedPackageIds(next)
    setIsSaved(!wasSaved)

    try {
      const result = wasSaved
        ? await unsavePackage(packageId)
        : await savePackage(packageId)
      setSavedPackageIds(result.packageIds)
      toast.success(
        wasSaved ? "Removed from favorites" : "Saved to your favorites",
        {
          description: wasSaved
            ? `${packageName} was removed from your saved packages.`
            : `${packageName} is saved to your account.`,
        }
      )
    } catch (error) {
      setSavedPackageIds(previousIds)
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update your saved packages"
      )
    }
  }, [
    isSaved,
    isSessionPending,
    packageId,
    packageName,
    pathname,
    router,
    session?.user,
  ])

  return { isSaved, toggleSave }
}
