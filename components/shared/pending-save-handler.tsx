"use client"

import { useEffect, useRef } from "react"
import { toast } from "sonner"

import {
  fetchSavedPackages,
  savePackage,
} from "@/lib/customer/saved-packages-api"
import { authClient } from "@/lib/shared/auth-client"
import {
  addSavedPackageId,
  clearPendingSaveId,
  getPendingSaveId,
  setSavedPackageIds,
} from "@/lib/shared/saved-packages"

export function PendingSaveHandler() {
  const { data: session, isPending } = authClient.useSession()
  const handledRef = useRef(false)

  useEffect(() => {
    if (isPending || !session?.user || handledRef.current) return
    handledRef.current = true

    const pendingId = getPendingSaveId()
    if (pendingId) clearPendingSaveId()

    void (async () => {
      try {
        const result = pendingId
          ? await savePackage(pendingId)
          : await fetchSavedPackages()
        setSavedPackageIds(result.packageIds)
        if (pendingId) {
          toast.success("Package saved to your favorites", {
            description: "Welcome back — your favorite is saved to your account.",
          })
        }
      } catch {
        if (pendingId) addSavedPackageId(pendingId)
        toast.error("We couldn't sync your saved packages right now")
      }
    })()
  }, [isPending, session?.user])

  return null
}
