import "server-only"

import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/shared/auth"

export type AuthenticatedApiMethod = "GET" | "POST" | "PATCH" | "DELETE"
export type AuthenticatedApiRole = "customer" | "manager" | "admin"

export async function forwardAuthenticatedApiRequest(
  request: Request,
  method: AuthenticatedApiMethod,
  backendPath: string,
  role: AuthenticatedApiRole,
  roleErrorMessage: string
) {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to continue" },
      { status: 401 }
    )
  }

  if (session.user.role !== role) {
    return NextResponse.json({ error: roleErrorMessage }, { status: 403 })
  }

  const backendUrl =
    process.env.FEASTORA_SERVER_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:5000"
      : undefined)

  if (!backendUrl) {
    return NextResponse.json(
      { error: "Set FEASTORA_SERVER_URL to the backend server origin" },
      { status: 503 }
    )
  }

  let baseUrl: URL

  try {
    baseUrl = new URL(backendUrl)
  } catch {
    return NextResponse.json(
      { error: "FEASTORA_SERVER_URL must be a valid URL" },
      { status: 503 }
    )
  }

  if (
    (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") ||
    baseUrl.pathname !== "/" ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    return NextResponse.json(
      { error: "FEASTORA_SERVER_URL must be an HTTP(S) server origin" },
      { status: 503 }
    )
  }

  const { token } = await auth.api.getToken({ headers: requestHeaders })
  let body: string | undefined

  if (method !== "GET") {
    const rawBody = await request.text()

    if (rawBody.trim()) {
      try {
        JSON.parse(rawBody)
      } catch {
        return NextResponse.json(
          { error: "Request body must be valid JSON" },
          { status: 400 }
        )
      }
      body = rawBody
    }
  }

  let backendResponse: Response

  try {
    backendResponse = await fetch(`${baseUrl.origin}${backendPath}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        ...(body ? { "content-type": "application/json" } : {}),
      },
      ...(body ? { body } : {}),
      cache: "no-store",
    })
  } catch {
    return NextResponse.json(
      { error: "Could not connect to the Feastora server" },
      { status: 502 }
    )
  }

  let responseBody: unknown

  try {
    responseBody = await backendResponse.json()
  } catch {
    return NextResponse.json(
      { error: "The Feastora server returned an invalid response" },
      { status: 502 }
    )
  }

  return NextResponse.json(responseBody, { status: backendResponse.status })
}
