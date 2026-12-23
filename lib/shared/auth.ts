import "server-only"

import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"

const secret = process.env.BETTER_AUTH_SECRET
const mongoUri = process.env.MONGODB_URI
const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"
const authOrigin = new URL(baseURL).origin

if (!secret || secret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be set to at least 32 characters")
}

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set")
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient
}

const mongoClient = globalForMongo.mongoClient ?? new MongoClient(mongoUri)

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
  baseURL,
  secret,
  database: mongodbAdapter(database),
  trustedOrigins: [baseURL],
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
