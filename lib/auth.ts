import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { db, schema } from "./db";
import { sendMail } from "./email";

export const SELF_SERVE_ROLES = ["creator", "brand"] as const;
export type Role = "creator" | "brand" | "admin";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema, transaction: true }),
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL, process.env.NEXT_PUBLIC_SITE_URL].filter(Boolean) as string[],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendMail(
        user.email,
        "Reset your Nocturne Media password",
        `Hi ${user.name},\n\nUse this link to set a new password. It expires in 1 hour.\n\n${url}\n\nIf you didn't ask for this, you can ignore this email.`,
      );
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      await sendMail(
        user.email,
        "Confirm your Nocturne Media email",
        `Hi ${user.name},\n\nConfirm your email to finish creating your account:\n\n${url}\n\nThe link expires in 24 hours.`,
      );
    },
  },

  user: {
    additionalFields: {
      // Accepted on sign-up, but the hook below only lets creator/brand through.
      role: { type: "string", required: false, defaultValue: "creator", input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (u) => {
          if (!SELF_SERVE_ROLES.includes(u.role as (typeof SELF_SERVE_ROLES)[number])) {
            throw new APIError("BAD_REQUEST", { message: "Choose a creator or brand account." });
          }
        },
      },
      update: {
        before: async (u) => {
          // Role changes only happen through admin tooling (scripts/make-admin.ts), never the user API.
          if ("role" in u) throw new APIError("FORBIDDEN", { message: "Role can't be changed here." });
        },
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 14,
    updateAge: 60 * 60 * 24,
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
