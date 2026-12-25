import type {
  BookingStatusKey,
  TransactionStatus,
} from "@/lib/admin/overview-api"

export function formatCompactBdt(bdt: number) {
  if (bdt >= 1_000_000) return `BDT ${(bdt / 1_000_000).toFixed(2)}M`
  if (bdt >= 100_000) return `BDT ${(bdt / 1_000).toFixed(0)}K`
  if (bdt >= 1_000) return `BDT ${(bdt / 1_000).toFixed(1)}K`
  return `BDT ${bdt.toLocaleString("en-BD")}`
}

export function formatBdt(bdt: number) {
  return `BDT ${Math.round(bdt).toLocaleString("en-BD")}`
}

export function formatRelativeTime(iso: string | null) {
  if (!iso) return "Just now"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "Just now"
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatShortDate(iso: string | null) {
  if (!iso) return "—"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatMethodLabel(method: string) {
  const normalized = method.toLowerCase()
  if (normalized === "stripe") return "Stripe"
  if (normalized === "sslcommerz") return "SSLCommerz"
  if (normalized === "manual") return "Manual"
  if (normalized === "unselected" || normalized === "pending") return "Unselected"
  return method.charAt(0).toUpperCase() + method.slice(1)
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "C"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export const BOOKING_STATUS_META: Record<
  BookingStatusKey,
  { label: string; color: string; pillClass: string }
> = {
  requested: {
    label: "Requested",
    color: "#5b83d7",
    pillClass: "bg-[#edf2fd] text-[#2f52a3]",
  },
  confirmed: {
    label: "Confirmed",
    color: "#3bcbb5",
    pillClass: "bg-[#e4f7f3] text-[#116b5e]",
  },
  preparing: {
    label: "Preparing",
    color: "#e0a14a",
    pillClass: "bg-[#fdf3e3] text-[#8a5912]",
  },
  in_progress: {
    label: "In progress",
    color: "#aa85d6",
    pillClass: "bg-[#f3edfc] text-[#5e3a8c]",
  },
  completed: {
    label: "Completed",
    color: "#17263a",
    pillClass: "bg-[#e9edf2] text-[#17263a]",
  },
  cancelled: {
    label: "Cancelled",
    color: "#ff6b57",
    pillClass: "bg-[#fff0ed] text-[#b43e2d]",
  },
}

export const TRANSACTION_STATUS_META: Record<
  TransactionStatus,
  { badge: string; dot: string }
> = {
  Paid: {
    badge: "bg-[#e4f7f3] text-[#0f6457] ring-1 ring-[#3bcbb5]/30",
    dot: "bg-[#1ca992]",
  },
  "Awaiting Review": {
    badge: "bg-[#fdf3e3] text-[#8a5912] ring-1 ring-[#e0a14a]/35",
    dot: "bg-[#e0a14a]",
  },
  Due: {
    badge: "bg-[#fff0ed] text-[#b43e2d] ring-1 ring-[#ff6b57]/30",
    dot: "bg-[#ff6b57]",
  },
  Checkout: {
    badge: "bg-[#edf2fd] text-[#2f52a3] ring-1 ring-[#5b83d7]/30",
    dot: "bg-[#5b83d7]",
  },
  Pending: {
    badge: "bg-[#f1f5f9] text-[#475569] ring-1 ring-[#cbd5e1]/60",
    dot: "bg-[#64748b]",
  },
  Failed: {
    badge: "bg-[#fee2e2] text-[#b91c1c] ring-1 ring-[#f87171]/40",
    dot: "bg-[#dc2626]",
  },
  Refunded: {
    badge: "bg-[#f3edfc] text-[#5e3a8c] ring-1 ring-[#aa85d6]/35",
    dot: "bg-[#8b5cf6]",
  },
  Cancelled: {
    badge: "bg-[#f4f4f5] text-[#52525b] ring-1 ring-[#d4d4d8]/70",
    dot: "bg-[#71717a]",
  },
}

export const PAYMENT_METHOD_COLORS: Record<string, string> = {
  stripe: "#5b83d7",
  sslcommerz: "#3bcbb5",
  manual: "#e0a14a",
  other: "#94a3b8",
}
