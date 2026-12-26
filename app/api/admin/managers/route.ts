import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { forwardAdminApiRequest } from "@/lib/admin/admin-api"
import { auth } from "@/lib/shared/auth"

export const runtime = "nodejs"

const ALLOWED_PARAMS = ["search", "status", "sort", "page", "limit"] as const

export function GET(request: Request) {
  const incomingUrl = new URL(request.url)
  const forwardedParams = new URLSearchParams()

  for (const key of ALLOWED_PARAMS) {
    const value = incomingUrl.searchParams.get(key)
    if (value !== null && value !== "") {
      forwardedParams.set(key, value)
    }
  }

  const queryString = forwardedParams.toString()
  return forwardAdminApiRequest(
    request,
    "GET",
    queryString ? `/api/admin/managers?${queryString}` : "/api/admin/managers"
  )
}

export async function POST(request: Request) {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to continue" },
      { status: 401 }
    )
  }
  if (session.user.role !== "admin") {
    return NextResponse.json(
      { error: "Admin access is required" },
      { status: 403 }
    )
  }

  let payload: Record<string, unknown>
  try {
    payload = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 }
    )
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : ""
  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : ""
  const password = typeof payload.password === "string" ? payload.password : ""
  const phoneNumber =
    typeof payload.phoneNumber === "string" ? payload.phoneNumber.trim() : ""
  const location =
    typeof payload.location === "string" ? payload.location.trim() : ""
  const businessName =
    typeof payload.businessName === "string" ? payload.businessName.trim() : ""

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { error: "Manager name must be between 2 and 100 characters" },
      { status: 400 }
    )
  }
  if (!email || !email.includes("@") || email.length > 200) {
    return NextResponse.json(
      { error: "Enter a valid email address" },
      { status: 400 }
    )
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Password must be between 8 and 128 characters" },
      { status: 400 }
    )
  }

  let createdUserId: string
  try {
    const signUpResult = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        ...(phoneNumber ? { phoneNumber } : {}),
        ...(location ? { location } : {}),
        ...(businessName ? { businessName } : {}),
      },
    })
    createdUserId = signUpResult.user.id
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Could not create manager account"
    const status = message.toLowerCase().includes("exist") ? 409 : 400
    return NextResponse.json({ error: message }, { status })
  }

  const backendUrl =
    process.env.FEASTORA_SERVER_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:5000"
      : undefined)

  if (!backendUrl) {
    return NextResponse.json(
      { error: "Set FEASTORA_SERVER_URL to promote the created account" },
      { status: 503 }
    )
  }

  let baseOrigin: string
  try {
    const parsed = new URL(backendUrl)
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash
    ) {
      throw new Error("Invalid origin")
    }
    baseOrigin = parsed.origin
  } catch {
    return NextResponse.json(
      { error: "FEASTORA_SERVER_URL must be a valid HTTP(S) server origin" },
      { status: 503 }
    )
  }

  const { token } = await auth.api.getToken({ headers: requestHeaders })

  let promoteRes: Response
  try {
    promoteRes = await fetch(
      `${baseOrigin}/api/admin/customers/${encodeURIComponent(createdUserId)}/role`,
      {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ role: "manager" }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    )
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    return NextResponse.json(
      {
        error: isTimeout
          ? "Account was created but role promotion timed out. Promote it manually under Customers."
          : "Account was created but could not reach backend to promote it. Promote it manually under Customers.",
      },
      { status: isTimeout ? 504 : 502 }
    )
  }

  if (!promoteRes.ok) {
    const errBody = (await promoteRes.json().catch(() => ({}))) as {
      error?: string
    }
    return NextResponse.json(
      {
        error:
          errBody.error ??
          "Account was created but role promotion to manager failed. Promote it manually under Customers.",
      },
      { status: promoteRes.status }
    )
  }

  return NextResponse.json(
    {
      manager: {
        id: createdUserId,
        name,
        email,
        role: "manager",
      },
    },
    { status: 201 }
  )
}
