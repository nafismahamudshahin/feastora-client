import "server-only"

import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"

const secret = process.env.BETTER_AUTH_SECRET
const mongoUri = process.env.MONGODB_URI
const rawBaseUrl = (
  process.env.BETTER_AUTH_URL ?? "http://localhost:3000"
).trim()
const authOrigin = new URL(rawBaseUrl).origin

if (!secret || secret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be set to at least 32 characters")
}

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set")
}

function buildTrustedOrigins() {
  const candidates = [
    authOrigin,
    ...(process.env.TRUSTED_ORIGINS ?? "").split(","),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ]
  const origins = new Set<string>()

  for (const raw of candidates) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        origins.add(parsed.origin)
      }
    } catch {
      console.warn(`Ignoring invalid TRUSTED_ORIGINS entry: ${trimmed}`)
    }
  }

  return [...origins]
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient
}

const mongoClient =
  globalForMongo.mongoClient ??
  new MongoClient(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 30000,
    maxPoolSize: 10,
  })

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = mongoClient
}

const database = mongoClient.db("feastora")

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

if (Boolean(googleClientId) !== Boolean(googleClientSecret)) {
  throw new Error(
    "Set both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to enable Google sign-in"
  )
}

export const auth = betterAuth({
  appName: "Feastora",
  baseURL: authOrigin,
  secret,
  database: mongodbAdapter(database),
  trustedOrigins: buildTrustedOrigins(),
  advanced: {
    useSecureCookies: authOrigin.startsWith("https://"),
  },
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: { alg: "ES256" },
      },
      jwt: {
        issuer: authOrigin,
        audience: authOrigin,
        expirationTime: "5m",
        definePayload: ({ user }) => ({ role: user.role }),
      },
    }),
  ],
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "manager", "admin"],
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phoneNumber: {
        type: "string",
        required: false,
        input: true,
      },
      location: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      businessAddress: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
})
