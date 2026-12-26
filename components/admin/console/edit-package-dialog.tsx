"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  AlertCircle,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  fetchAdminPackageDetails,
  updateAdminPackage,
  type AdminPackageEditable,
} from "@/lib/admin/console-api"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"

const inputClass =
  "h-9 w-full rounded-xl border border-[var(--feastora-border)] bg-white px-3 text-xs text-[var(--feastora-ink)] outline-none focus:border-[var(--feastora-accent)]"

export function AdminEditPackageDialog({
  packageId,
  categories,
  onOpenChange,
  onSaved,
}: {
  packageId: string | null
  categories: string[]
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const [pkg, setPkg] = useState<AdminPackageEditable | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newDish, setNewDish] = useState({
    name: "",
    category: "Main course",
    description: "",
    imageUrl: "",
  })
  const [galleryDraft, setGalleryDraft] = useState("")

  useEffect(() => {
    if (!packageId) return
    const controller = new AbortController()
    const id = packageId
    void Promise.resolve().then(() => {
      if (controller.signal.aborted) return
      setIsLoading(true)
      setError(null)
      setPkg(null)
      fetchAdminPackageDetails(id, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setPkg(result)
        })
        .catch((requestError: unknown) => {
          if (!controller.signal.aborted) {
            setError(
              requestError instanceof Error
                ? requestError.message
                : "Could not load package"
            )
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false)
        })
    })
    return () => controller.abort()
  }, [packageId])

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    if (!pkg) return
    if (pkg.menuItems.length === 0) {
      toast.error("Keep at least one menu item in the package")
      return
    }
    setIsSaving(true)
    setError(null)
    try {
      await updateAdminPackage(pkg.id, {
        name: pkg.name.trim(),
        category: pkg.category.trim(),
        description: pkg.description.trim(),
        imageUrl: pkg.imageUrl.trim(),
        imageUrls: pkg.imageUrls,
        pricePerPerson: Number(pkg.pricePerPerson),
        minimumGuests: Number(pkg.minimumGuests),
        menuItems: pkg.menuItems,
      })
      toast.success(`"${pkg.name}" updated.`)
      onOpenChange(false)
      onSaved()
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not update package"
      )
    } finally {
      setIsSaving(false)
    }
  }

  function addDish() {
    const trimmedName = newDish.name.trim()
    if (!trimmedName || !pkg) return
    const trimmedImg = newDish.imageUrl.trim()
    if (trimmedImg && !getSafeProfileImageUrl(trimmedImg)) {
      toast.error("Enter a valid HTTP or HTTPS dish image URL")
      return
    }
    setPkg({
      ...pkg,
      menuItems: [
        ...pkg.menuItems,
        {
          name: trimmedName,
          category: newDish.category,
          description: newDish.description.trim(),
          ...(trimmedImg ? { imageUrl: trimmedImg } : {}),
        },
      ],
    })
    setNewDish({ name: "", category: "Main course", description: "", imageUrl: "" })
  }

  function addGalleryUrl() {
    if (!pkg) return
    const safe = getSafeProfileImageUrl(galleryDraft.trim())
    if (!safe) {
      toast.error("Enter a valid HTTP or HTTPS image URL")
      return
    }
    if (pkg.imageUrls.includes(safe) || pkg.imageUrls.length >= 8) return
    setPkg({ ...pkg, imageUrls: [...pkg.imageUrls, safe] })
    setGalleryDraft("")
  }

  return (
    <Dialog
      open={Boolean(packageId)}
      onOpenChange={(open) => {
        if (!isSaving) onOpenChange(open)
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-semibold">
            Inspect &amp; edit package
          </DialogTitle>
          <DialogDescription className="text-xs">
            Review or update package pricing, details, gallery, and included
            menu items.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center gap-2 text-xs text-[var(--feastora-muted)]">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading package details...
          </div>
        ) : pkg ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                  Package name
                </span>
                <input
                  required
                  value={pkg.name}
                  onChange={(e) => setPkg({ ...pkg, name: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                  Category
                </span>
                <select
                  required
                  value={pkg.category}
                  onChange={(e) => setPkg({ ...pkg, category: e.target.value })}
                  className={inputClass}
                >
                  {(categories.includes(pkg.category)
                    ? categories
                    : [pkg.category, ...categories]
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                  Price per person (BDT)
                </span>
                <input
                  type="number"
                  min={1}
                  required
                  value={pkg.pricePerPerson}
                  onChange={(e) =>
                    setPkg({ ...pkg, pricePerPerson: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                  Minimum guests
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={pkg.minimumGuests}
                  onChange={(e) =>
                    setPkg({ ...pkg, minimumGuests: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                Description
              </span>
              <textarea
                rows={2}
                required
                value={pkg.description}
                onChange={(e) => setPkg({ ...pkg, description: e.target.value })}
                className="w-full resize-y rounded-xl border border-[var(--feastora-border)] bg-white px-3 py-2 text-xs outline-none focus:border-[var(--feastora-accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                Cover image URL
              </span>
              <input
                type="url"
                value={pkg.imageUrl}
                onChange={(e) => setPkg({ ...pkg, imageUrl: e.target.value })}
                placeholder="https://..."
                className={inputClass}
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-[var(--feastora-ink-soft)]">
                Gallery URLs ({pkg.imageUrls.length}/8)
              </span>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={galleryDraft}
                  onChange={(e) => setGalleryDraft(e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addGalleryUrl}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[var(--feastora-night)] px-3 text-xs font-semibold text-white"
                >
                  <Plus className="size-3" aria-hidden="true" />
                  Add
                </button>
              </div>
              {pkg.imageUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {pkg.imageUrls.map((url) => (
                    <div
                      key={url}
                      className="relative h-12 w-16 overflow-hidden rounded-lg border border-[var(--feastora-border)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setPkg({
                            ...pkg,
                            imageUrls: pkg.imageUrls.filter((u) => u !== url),
                          })
                        }
                        className="absolute top-0.5 right-0.5 rounded-full bg-black/70 p-0.5 text-white"
                        aria-label="Remove image"
                      >
                        <X className="size-2.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 rounded-2xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)]/60 p-3.5">
              <p className="text-[11px] font-bold tracking-wide text-[var(--feastora-ink-soft)] uppercase">
                Included menu items ({pkg.menuItems.length})
              </p>
              <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {pkg.menuItems.map((item, idx) => (
                  <li
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--feastora-border)] bg-white p-2.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {getSafeProfileImageUrl(item.imageUrl) && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={getSafeProfileImageUrl(item.imageUrl) ?? ""}
                          alt={item.name}
                          className="size-9 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[var(--feastora-ink)]">
                          {item.name}
                        </p>
                        <p className="truncate text-[10px] text-[var(--feastora-muted)]">
                          {item.category}
                          {item.description ? ` · ${item.description}` : ""}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPkg({
                          ...pkg,
                          menuItems: pkg.menuItems.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-1.5 text-[var(--feastora-muted)] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="grid gap-2 border-t border-[var(--feastora-border)] pt-3 sm:grid-cols-2">
                <input
                  value={newDish.name}
                  onChange={(e) =>
                    setNewDish({ ...newDish, name: e.target.value })
                  }
                  placeholder="New dish name"
                  className={inputClass}
                />
                <select
                  value={newDish.category}
                  onChange={(e) =>
                    setNewDish({ ...newDish, category: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>Appetizer</option>
                  <option>Main course</option>
                  <option>Side</option>
                  <option>Dessert</option>
                  <option>Beverage</option>
                </select>
                <input
                  value={newDish.description}
                  onChange={(e) =>
                    setNewDish({ ...newDish, description: e.target.value })
                  }
                  placeholder="Short description"
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <input
                    value={newDish.imageUrl}
                    onChange={(e) =>
                      setNewDish({ ...newDish, imageUrl: e.target.value })
                    }
                    placeholder="Image URL (optional)"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addDish}
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[var(--feastora-night)] px-3 text-xs font-semibold text-white"
                  >
                    <Plus className="size-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
              >
                <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}

            <DialogFooter>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onOpenChange(false)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[var(--feastora-night)] px-5 text-xs font-bold text-white transition hover:bg-[var(--feastora-deep)] disabled:opacity-60"
              >
                {isSaving ? (
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="size-3.5" aria-hidden="true" />
                )}
                Save changes
              </button>
            </DialogFooter>
          </form>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs text-[#b91c1c]">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            {error ?? "Package not found"}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
