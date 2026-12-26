import { NextResponse } from "next/server"

export const runtime = "nodejs"

export async function POST(request: Request) {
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

  try {
    const body = await request.text()
    const response = await fetch(`${baseUrl.origin}/api/ai/assistant`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    })
    const data: unknown = await response.json()
    return NextResponse.json(data, { status: response.status })
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    return NextResponse.json(
      {
        error: isTimeout
          ? "The Feastora AI assistant timed out. Please try again."
          : "Could not reach the Feastora AI assistant",
      },
      { status: isTimeout ? 504 : 502 }
    )
  }
}
