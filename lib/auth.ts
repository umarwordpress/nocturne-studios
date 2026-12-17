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
        `Hi ${user.name},\n\nWe got a request to reset your password. The link expires in 1 hour.\n\nIf you didn't ask for this, you can ignore this email. Your password won't change.`,
        { label: "Set a new password", url },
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
        `Hi ${user.name},\n\nConfirm your email to finish setting up your Nocturne Media account. The link expires in 24 hours.\n\nIf you didn't create an account, you can ignore this email.`,
        { label: "Confirm email", url },
      );
    },
    afterEmailVerification: async (user) => {
      const role = (user as { role?: string }).role;
      // The email is already verified: a failed welcome mail must not fail the request.
      await sendMail(
        user.email,
        "Welcome to Nocturne Media",
        `Hi ${user.name},\n\nYour email is confirmed and your account is ready.\n\n${
          role === "brand"
            ? "Next: finish your company details, then create your first campaign. You set the budget and rate per 1,000 views, and we review it before it goes live."
            : "Next: browse campaigns and join one. Post your video, then submit its link. You earn for the views it gets."
        }`,
        { label: "Go to your dashboard", url: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/login` },
      ).catch((e) => console.error("[email] welcome failed:", e));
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
