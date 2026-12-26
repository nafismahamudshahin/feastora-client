"use client"

import { useEffect, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ClipboardList,
  CreditCard,
  ImagePlus,
  LoaderCircle,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  UsersRound,
  X,
} from "lucide-react"
import { motion, useReducedMotion } from "framer-motion"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { buttonVariants } from "@/components/shared/ui/button"
import { getSafeProfileImageUrl } from "@/lib/shared/profile-image"
import { cn } from "@/lib/shared/utils"
import {
  createManagerPackage,
  deleteManagerPackage,
  fetchManagerCategories,
  fetchManagerPackage,
  fetchManagerPackagesWithStatus,
  updateManagerPackage,
  type ManagerCateringPackage as CateringPackage,
  type ManagerMenuItem as MenuItem,
} from "@/lib/manager/packages-api"
import type { ManagerSuspensionInfo } from "@/lib/manager/overview-api"
import { ManagerSuspensionBanner } from "./overview/manager-suspension-banner"

type ManagerSection = "booking-requests" | "events" | "payments"

const sectionDetails: Record<
  ManagerSection,
  {
    title: string
    description: string
    eyebrow: string
    emptyTitle: string
    emptyDescription: string
    icon: typeof CalendarDays
  }
> = {
  "booking-requests": {
    title: "Booking requests",
    description: "Review catering inquiries and keep every request moving.",
    eyebrow: "REQUEST INBOX",
    emptyTitle: "No booking requests yet",
    emptyDescription:
      "New customer inquiries will appear here when booking tools are connected.",
    icon: ClipboardList,
  },
  events: {
    title: "Events",
    description:
      "Keep track of the events your catering team is preparing for.",
    eyebrow: "EVENTS",
    emptyTitle: "No upcoming events",
    emptyDescription:
      "Confirmed events will show up here once your booking schedule is connected.",
    icon: CalendarDays,
  },
  payments: {
    title: "Payments",
    description: "Review payment status for completed catering events.",
    eyebrow: "PAYMENTS",
    emptyTitle: "Payment records are attached to bookings",
    emptyDescription:
      "Open a booking request to review its payment status or confirm an offline payment.",
    icon: CreditCard,
  },
}

const fieldClassName =
  "h-10 w-full rounded-lg border border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-3 text-sm text-[var(--feastora-ink)] outline-none transition placeholder:text-[var(--feastora-muted)] focus:border-[var(--feastora-accent-deep)] focus:ring-4 focus:ring-[var(--feastora-accent)]/15"

function ManagerPageIntro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
      className="relative isolate overflow-hidden rounded-[24px] bg-[var(--feastora-night)] px-6 py-7 text-white shadow-[0_20px_60px_rgba(16,24,39,0.12)] sm:px-8 sm:py-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 -z-10 size-80 rounded-full bg-[radial-gradient(circle,rgba(255,107,87,0.2),transparent_68%)]"
      />
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-[10px] font-bold tracking-[0.18em] text-[var(--feastora-accent-bright)] uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">
            {description}
          </p>
        </div>
        {action}
      </div>
    </motion.section>
  )
}

function ManagerPanel({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description: string
  icon: typeof CalendarDays
  children: ReactNode
}) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
      className="rounded-2xl border border-[var(--feastora-border)] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,39,0.035)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--feastora-accent-tint)] text-[var(--feastora-accent-deep)]">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-[var(--feastora-ink)]">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-5 text-[var(--feastora-muted)]">
            {description}
          </p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </motion.section>
  )
}

function EmptyManagerState({
  title,
  description,
  icon: Icon,
}: {
  title: string
  description: string
  icon: typeof CalendarDays
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-7 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-white text-[var(--feastora-accent-deep)] shadow-sm">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-[var(--feastora-ink)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-5 text-[var(--feastora-muted)]">
        {description}
      </p>
    </div>
  )
}

export function ManagerSectionPage({ section }: { section: ManagerSection }) {
  const details = sectionDetails[section]

  return (
    <div className="space-y-6 sm:space-y-8">
      <ManagerPageIntro
        eyebrow={details.eyebrow}
        title={details.title}
        description={details.description}
      />
      <ManagerPanel
        title={details.title}
        description={details.description}
        icon={details.icon}
      >
        <EmptyManagerState
          title={details.emptyTitle}
          description={details.emptyDescription}
          icon={details.icon}
        />
        {section === "payments" && (
          <Link
            href="/dashboard/manager/booking-requests"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
          >
            Manage booking payments
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </ManagerPanel>
    </div>
  )
}

export function ManagerPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([])
  const [suspension, setSuspension] = useState<ManagerSuspensionInfo | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [packageToDelete, setPackageToDelete] =
    useState<CateringPackage | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirmDelete() {
    if (!packageToDelete) return
    setIsDeleting(true)
    try {
      await deleteManagerPackage(packageToDelete.id)
      setPackages((current) =>
        current.filter((item) => item.id !== packageToDelete.id)
      )
      toast.success(`"${packageToDelete.name}" has been deleted.`)
      setPackageToDelete(null)
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this package"
      )
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    async function loadPackages() {
      try {
        const result = await fetchManagerPackagesWithStatus()

        if (!cancelled) {
          setPackages(result.packages)
          setSuspension(result.suspension)
          setError(null)
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load your packages"
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadPackages()

    return () => {
      cancelled = true
    }
  }, [retryCount])

  return (
    <div className="space-y-6 sm:space-y-8">
      <ManagerPageIntro
        eyebrow="YOUR CATERING MENU"
        title="Packages"
        description="Create and organize the catering packages customers can book for their events."
        action={
          <Link
            href="/dashboard/manager/packages/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 shrink-0 gap-2 rounded-full bg-[var(--feastora-accent)] px-5 font-semibold text-[var(--feastora-night)] hover:bg-[var(--feastora-accent-hover)]"
            )}
          >
            <Plus className="size-4" aria-hidden="true" />
            New package
          </Link>
        }
      />
      {suspension?.active && <ManagerSuspensionBanner suspension={suspension} />}
      <ManagerPanel
        title="Your packages"
        description="Published and draft catering packages will be listed here."
        icon={Store}
      >
        {isLoading ? (
          <div
            role="status"
            className="flex min-h-44 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
          >
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            Loading your packages...
          </div>
        ) : error ? (
          <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-5 py-7 text-center">
            <p className="text-sm font-semibold text-[var(--feastora-ink)]">
              Could not load packages
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-5 text-[var(--feastora-muted)]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => {
                setError(null)
                setIsLoading(true)
                setRetryCount((count) => count + 1)
              }}
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[var(--feastora-accent-deep)] hover:underline"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : packages.length === 0 ? (
          <EmptyManagerState
            title="Start with your first package"
            description="Add a package name, menu items, and pricing to prepare your catering service for customers."
            icon={PackageOpen}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {packages.map((managerPackage) => (
              <article
                key={managerPackage.id}
                className="rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-[var(--feastora-accent-tint)] px-2.5 py-1 text-[10px] font-semibold text-[var(--feastora-accent-deep)]">
                      {managerPackage.category}
                    </span>
                    <h3 className="mt-2 truncate text-sm font-semibold text-[var(--feastora-ink)]">
                      {managerPackage.name}
                    </h3>
                  </div>
                  <Store
                    className="mt-1 size-4 shrink-0 text-[var(--feastora-muted)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[var(--feastora-muted)]">
                  {managerPackage.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--feastora-border)] pt-3 text-xs">
                  <span className="font-semibold text-[var(--feastora-ink)]">
                    ৳{managerPackage.pricePerPerson.toLocaleString("en-BD")}
                    <span className="font-normal text-[var(--feastora-muted)]">
                      {" "}
                      / person
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--feastora-muted)]">
                    <UsersRound className="size-3.5" aria-hidden="true" />
                    Min. {managerPackage.minimumGuests}
                  </span>
                  <span className="text-[var(--feastora-muted)]">
                    {managerPackage.menuItems.length} menu items
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/manager/packages/${managerPackage.id}/edit`}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--feastora-border)] bg-white px-3 text-xs font-semibold text-[var(--feastora-ink-soft)] transition-colors hover:border-[var(--feastora-accent)] hover:text-[var(--feastora-ink)]"
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    Edit package
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPackageToDelete(managerPackage)}
                    aria-label={`Delete ${managerPackage.name}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--feastora-border)] bg-white px-3 text-xs font-semibold text-[var(--feastora-muted)] transition-colors hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </ManagerPanel>

      <Dialog
        open={Boolean(packageToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setPackageToDelete(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {packageToDelete && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#fef2f2] text-[#dc2626]">
                    <AlertTriangle className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <DialogTitle className="font-serif text-xl font-semibold">
                      Delete package?
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      Packages linked to existing bookings cannot be deleted.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <p className="rounded-xl border border-[var(--feastora-border)] bg-white p-3.5 text-xs leading-5 text-[var(--feastora-ink-soft)]">
                Are you sure you want to delete{" "}
                <strong className="text-[var(--feastora-ink)]">
                  {packageToDelete.name}
                </strong>
                ? This removes it permanently from your catalog.
              </p>
              <DialogFooter>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setPackageToDelete(null)}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--feastora-border)] bg-white px-5 text-xs font-semibold text-[var(--feastora-ink-soft)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => void handleConfirmDelete()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#dc2626] px-5 text-xs font-bold text-white transition hover:bg-[#b91c1c] disabled:opacity-60"
                >
                  {isDeleting && (
                    <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Delete package
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

const DEFAULT_PACKAGE_CATEGORIES = [
  "Wedding Catering",
  "Corporate Catering",
  "Birthday Catering",
  "Outdoor Catering",
  "Family Gathering",
  "Other",
]

const emptyMenuItem: MenuItem = {
  name: "",
  category: "Main course",
  description: "",
  imageUrl: "",
}

export function ManagerCreatePackagePage() {
  return <ManagerPackageForm />
}

export function ManagerEditPackagePage({ packageId }: { packageId: string }) {
  return <ManagerPackageForm packageId={packageId} />
}

function ManagerPackageForm({ packageId }: { packageId?: string }) {
  const router = useRouter()
  const isEditing = Boolean(packageId)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [draftItem, setDraftItem] = useState<MenuItem>(emptyMenuItem)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [galleryUrls, setGalleryUrls] = useState<string[]>([])
  const [galleryDraft, setGalleryDraft] = useState("")
  const [categories, setCategories] = useState<string[]>(
    DEFAULT_PACKAGE_CATEGORIES
  )
  const [isSaving, setIsSaving] = useState(false)
  const [existingPackage, setExistingPackage] =
    useState<CateringPackage | null>(null)
  const [isLoadingPackage, setIsLoadingPackage] = useState(isEditing)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchManagerCategories()
      .then((list) => {
        if (active && list.length > 0) setCategories(list)
      })
      .catch(() => {
        // Keep default fallback categories silently if endpoint is temporarily unavailable.
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const currentPackageId = packageId ?? ""
    if (!currentPackageId) {
      return
    }

    let cancelled = false

    async function loadPackage() {
      try {
        const result = await fetchManagerPackage(currentPackageId)

        if (!cancelled) {
          setExistingPackage(result)
          setMenuItems(result.menuItems)
          setGalleryUrls(Array.isArray(result.imageUrls) ? result.imageUrls : [])
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load this package"
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPackage(false)
        }
      }
    }

    void loadPackage()

    return () => {
      cancelled = true
    }
  }, [packageId])

  if (isEditing && isLoadingPackage) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-2 text-sm text-[var(--feastora-muted)]"
      >
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Loading package...
      </div>
    )
  }

  if (isEditing && (loadError || !existingPackage)) {
    return (
      <div className="rounded-2xl border border-[var(--feastora-border)] bg-white p-6 text-center">
        <p className="text-sm font-semibold text-[var(--feastora-ink)]">
          Could not load this package
        </p>
        <p className="mt-2 text-xs text-[var(--feastora-muted)]">
          {loadError ?? "Package not found"}
        </p>
        <Link
          href="/dashboard/manager/packages"
          className="mt-4 inline-flex text-sm font-semibold text-[var(--feastora-accent-deep)] hover:underline"
        >
          Return to packages
        </Link>
      </div>
    )
  }

  function handleAddGalleryUrl() {
    const trimmed = galleryDraft.trim()
    if (!trimmed) return
    const safe = getSafeProfileImageUrl(trimmed)
    if (!safe) {
      toast.error("Enter a valid HTTP or HTTPS gallery image URL")
      return
    }
    if (galleryUrls.includes(safe)) {
      toast.error("That gallery image URL is already added")
      return
    }
    if (galleryUrls.length >= 8) {
      toast.error("You can add up to 8 gallery images")
      return
    }
    setGalleryUrls((current) => [...current, safe])
    setGalleryDraft("")
  }

  function handleItemSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedImage = (draftItem.imageUrl ?? "").trim()
    if (trimmedImage && !getSafeProfileImageUrl(trimmedImage)) {
      toast.error("Enter a valid HTTP or HTTPS image URL for this dish")
      return
    }

    const item: MenuItem = {
      name: draftItem.name.trim(),
      category: draftItem.category,
      description: draftItem.description.trim(),
      ...(trimmedImage ? { imageUrl: trimmedImage } : {}),
    }

    if (!item.name) {
      return
    }

    setMenuItems((currentItems) =>
      editingIndex === null
        ? [...currentItems, item]
        : currentItems.map((currentItem, index) =>
            index === editingIndex ? item : currentItem
          )
    )
    setDraftItem(emptyMenuItem)
    setEditingIndex(null)
  }

  async function handlePackageSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (menuItems.length === 0) {
      toast.error("Add at least one menu item before saving the package")
      return
    }

    const formData = new FormData(event.currentTarget)
    const imageUrl = String(formData.get("imageUrl") ?? "").trim()
    const packageData = {
      name: String(formData.get("packageName") ?? "").trim(),
      category: String(formData.get("category") ?? ""),
      description: String(formData.get("description") ?? "").trim(),
      pricePerPerson: Number(formData.get("pricePerPerson")),
      minimumGuests: Number(formData.get("minimumGuests")),
      ...(imageUrl ? { imageUrl } : {}),
      ...(galleryUrls.length ? { imageUrls: galleryUrls } : {}),
      menuItems,
    }

    setIsSaving(true)

    try {
      if (packageId) {
        await updateManagerPackage(packageId, packageData)
      } else {
        await createManagerPackage(packageData)
      }

      toast.success(
        isEditing
          ? "Package updated successfully"
          : "Package created successfully"
      )
      router.push("/dashboard/manager/packages")
      router.refresh()
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Could not save your package"
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[var(--feastora-muted)]"
      >
        <Link
          href="/dashboard/manager"
          className="transition-colors hover:text-[var(--feastora-ink)]"
        >
          Dashboard
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/dashboard/manager/packages"
          className="transition-colors hover:text-[var(--feastora-ink)]"
        >
          Packages
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-[var(--feastora-ink)]">
          {isEditing ? "Edit package" : "New package"}
        </span>
      </nav>

      <ManagerPageIntro
        eyebrow="MANAGER WORKSPACE"
        title={
          isEditing ? "Edit catering package" : "Create a catering package"
        }
        description={
          isEditing
            ? "Update your package details and menu."
            : "Build a clear, inviting offer customers can choose for their event."
        }
        action={
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white/75">
            <Store className="size-4 text-[var(--feastora-accent-bright)]" />
            Packages
          </span>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1fr]">
        <ManagerPanel
          title="Package details"
          description="Share the essentials customers need to choose your service."
          icon={PackageOpen}
        >
          <form
            id="package-details-form"
            onSubmit={handlePackageSubmit}
            className="space-y-4"
          >
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                Package name
              </span>
              <input
                name="packageName"
                required
                defaultValue={existingPackage?.name}
                placeholder="e.g. Royal Wedding Feast"
                className={fieldClassName}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                Catering category
              </span>
              <select
                name="category"
                required
                defaultValue={existingPackage?.category ?? ""}
                className={fieldClassName}
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {(existingPackage?.category &&
                !categories.some(
                  (c) =>
                    c.toLowerCase() === existingPackage.category.toLowerCase()
                )
                  ? [existingPackage.category, ...categories]
                  : categories
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                Description
              </span>
              <textarea
                name="description"
                required
                defaultValue={existingPackage?.description}
                rows={3}
                placeholder="Describe the menu and the kind of event this package suits."
                className={cn(
                  fieldClassName,
                  "h-auto min-h-24 resize-y py-2.5 leading-5"
                )}
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                  Price per person (৳)
                </span>
                <input
                  name="pricePerPerson"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={existingPackage?.pricePerPerson}
                  placeholder="1450"
                  className={fieldClassName}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                  Minimum guests
                </span>
                <input
                  name="minimumGuests"
                  type="number"
                  min="1"
                  step="1"
                  required
                  defaultValue={existingPackage?.minimumGuests}
                  placeholder="100"
                  className={fieldClassName}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="package-image-url"
                className="text-xs font-medium text-[var(--feastora-ink-soft)]"
              >
                Package image URL (optional)
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-3">
                <ImagePlus
                  className="size-5 shrink-0 text-[var(--feastora-accent-deep)]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <input
                    id="package-image-url"
                    name="imageUrl"
                    type="url"
                    defaultValue={existingPackage?.imageUrl}
                    placeholder="https://example.com/package.jpg"
                    className={fieldClassName}
                  />
                  <p className="mt-1 text-[10px] text-[var(--feastora-muted)]">
                    Use a publicly accessible image URL.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gallery-image-url"
                  className="text-xs font-medium text-[var(--feastora-ink-soft)]"
                >
                  Gallery images (optional, up to 8)
                </label>
                <span className="text-[10px] text-[var(--feastora-muted)] tabular-nums">
                  {galleryUrls.length}/8
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  id="gallery-image-url"
                  type="url"
                  value={galleryDraft}
                  onChange={(event) => setGalleryDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault()
                      handleAddGalleryUrl()
                    }
                  }}
                  placeholder="https://example.com/gallery-photo.jpg"
                  className={fieldClassName}
                />
                <button
                  type="button"
                  onClick={handleAddGalleryUrl}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg bg-[var(--feastora-night)] px-3 text-xs font-semibold text-white transition hover:bg-[var(--feastora-deep)]"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Add
                </button>
              </div>
              {galleryUrls.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {galleryUrls.map((url) => (
                    <div
                      key={url}
                      className="group relative h-16 overflow-hidden rounded-lg border border-[var(--feastora-border)] bg-[var(--feastora-paper-soft)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt=""
                        className="size-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryUrls((current) =>
                            current.filter((item) => item !== url)
                          )
                        }
                        aria-label="Remove gallery image"
                        className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#dc2626]"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </form>
        </ManagerPanel>

        <ManagerPanel
          title="Menu items"
          description="Add the dishes included in this package."
          icon={ClipboardList}
        >
          <div className="space-y-3">
            {menuItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--feastora-border)] bg-[var(--feastora-paper)] px-4 py-5 text-center">
                <p className="text-xs font-medium text-[var(--feastora-ink-soft)]">
                  No menu items added
                </p>
                <p className="mt-1 text-[11px] text-[var(--feastora-muted)]">
                  Add dishes below to build your package menu.
                </p>
              </div>
            ) : (
              <ul className="space-y-2" aria-label="Package menu items">
                {menuItems.map((item, index) => {
                  const dishThumb = getSafeProfileImageUrl(item.imageUrl)
                  return (
                  <li
                    key={`${item.name}-${index}`}
                    className="flex items-start gap-3 rounded-xl border border-[var(--feastora-border)] bg-[var(--feastora-paper)] p-3"
                  >
                    {dishThumb ? (
                      <div className="size-10 shrink-0 overflow-hidden rounded-lg border border-[var(--feastora-border)] bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={dishThumb}
                          alt={item.name}
                          className="size-full object-cover"
                        />
                      </div>
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--feastora-accent-deep)] shadow-sm">
                        <Check className="size-4" aria-hidden="true" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[var(--feastora-ink)]">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[var(--feastora-muted)]">
                        {item.category}
                        {item.description ? ` · ${item.description}` : ""}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => {
                          setDraftItem({
                            ...item,
                            imageUrl: item.imageUrl ?? "",
                          })
                          setEditingIndex(index)
                        }}
                        className="rounded-md p-1.5 text-[var(--feastora-muted)] transition-colors hover:bg-white hover:text-[var(--feastora-ink)]"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => {
                          setMenuItems((currentItems) =>
                            currentItems.filter(
                              (_, currentIndex) => currentIndex !== index
                            )
                          )
                          if (editingIndex === index) {
                            setDraftItem(emptyMenuItem)
                            setEditingIndex(null)
                          } else if (
                            editingIndex !== null &&
                            editingIndex > index
                          ) {
                            setEditingIndex(editingIndex - 1)
                          }
                        }}
                        className="rounded-md p-1.5 text-[var(--feastora-muted)] transition-colors hover:bg-[var(--feastora-accent-tint)] hover:text-[var(--feastora-accent-deep)]"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                  )
                })}
              </ul>
            )}

            <form
              onSubmit={handleItemSubmit}
              className="space-y-3 rounded-xl border border-[var(--feastora-border)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--feastora-ink)]">
                  {editingIndex === null ? "Add a menu item" : "Edit menu item"}
                </p>
                {editingIndex !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftItem(emptyMenuItem)
                      setEditingIndex(null)
                    }}
                    className="text-[10px] font-medium text-[var(--feastora-muted)] hover:text-[var(--feastora-ink)]"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="sr-only" htmlFor="menu-item-name">
                  Item name
                </label>
                <input
                  id="menu-item-name"
                  required
                  value={draftItem.name}
                  onChange={(event) =>
                    setDraftItem((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Item name"
                  className={fieldClassName}
                />
                <label className="sr-only" htmlFor="menu-item-category">
                  Category
                </label>
                <select
                  id="menu-item-category"
                  value={draftItem.category}
                  onChange={(event) =>
                    setDraftItem((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  className={fieldClassName}
                >
                  <option>Appetizer</option>
                  <option>Main course</option>
                  <option>Side</option>
                  <option>Dessert</option>
                  <option>Beverage</option>
                </select>
              </div>
              <label className="sr-only" htmlFor="menu-item-description">
                Short description
              </label>
              <input
                id="menu-item-description"
                value={draftItem.description}
                onChange={(event) =>
                  setDraftItem((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Short description (optional)"
                className={fieldClassName}
              />
              <label className="sr-only" htmlFor="menu-item-image">
                Dish image URL
              </label>
              <input
                id="menu-item-image"
                type="url"
                value={draftItem.imageUrl ?? ""}
                onChange={(event) =>
                  setDraftItem((current) => ({
                    ...current,
                    imageUrl: event.target.value,
                  }))
                }
                placeholder="Dish image URL (optional)"
                className={fieldClassName}
              />
              <button
                type="submit"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "h-9 gap-1.5 rounded-lg bg-[var(--feastora-night)] px-3.5 text-xs text-white hover:bg-[var(--feastora-deep)]"
                )}
              >
                {editingIndex === null ? (
                  <Plus className="size-3.5" aria-hidden="true" />
                ) : (
                  <Check className="size-3.5" aria-hidden="true" />
                )}
                {editingIndex === null ? "Add item" : "Save changes"}
              </button>
            </form>
          </div>
        </ManagerPanel>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-[var(--feastora-border)] pt-5 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/manager/packages"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-10 rounded-full border-[var(--feastora-border)] px-5 text-[var(--feastora-ink-soft)]"
          )}
        >
          <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
          Cancel
        </Link>
        <button
          type="submit"
          form="package-details-form"
          disabled={isSaving}
          className={cn(
            buttonVariants(),
            "h-10 rounded-full bg-[var(--feastora-accent)] px-5 font-semibold text-[var(--feastora-night)] hover:bg-[var(--feastora-accent-hover)]"
          )}
        >
          {isSaving ? (
            <LoaderCircle
              className="mr-2 size-4 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <ArrowRight className="mr-2 size-4" aria-hidden="true" />
          )}
          {isSaving
            ? isEditing
              ? "Saving changes..."
              : "Saving..."
            : isEditing
              ? "Update package"
              : "Save package"}
        </button>
      </div>
    </div>
  )
}
