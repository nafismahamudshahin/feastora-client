"use client"

import { useState } from "react"

import { cn } from "@/lib/shared/utils"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"

type ProfileAvatarProps = {
  imageUrl?: string | null
  initial: string
  className?: string
}

export function ProfileAvatar({
  imageUrl,
  initial,
  className,
}: ProfileAvatarProps) {
  const imageSrc = getSafeProfileImageUrl(imageUrl)
  const [failedImage, setFailedImage] = useState<string | null>(null)

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--feastora-accent)] font-semibold text-[var(--feastora-ink)]",
        className
      )}
    >
      {imageSrc && imageSrc !== failedImage ? (
        // User-provided URLs are dynamic, so render directly instead of using Next's image optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          className="size-full object-cover"
          onError={() => setFailedImage(imageSrc)}
        />
      ) : (
        initial
      )}
    </span>
  )
}
