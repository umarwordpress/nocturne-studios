"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAPIError } from "better-auth/api";
import { auth, SELF_SERVE_ROLES } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { getSession, roleHome } from "@/lib/session";
import type { Role } from "@/lib/auth";

// `values` echoes what was typed (never passwords) so a failed submit doesn't wipe the form.
export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: string;
  values?: Record<string, string>;
} | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Only same-site relative paths, so a crafted ?next= can't bounce users to another site. */
function safeNext(next: string) {
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}

function messageFrom(e: unknown, fallback: string) {
  return isAPIError(e) && e.body?.message ? e.body.message : fallback;
}

export async function signUpAction(_: FormState, form: FormData): Promise<FormState> {
  const name = str(form, "name");
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const role = str(form, "role");
  const terms = form.get("terms") === "on";
  const values = { name, email, role, terms: terms ? "on" : "" };

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 80) fieldErrors.name = "Enter your full name.";
  if (!EMAIL.test(email) || email.length > 254) fieldErrors.email = "Enter a valid email address.";
  if (password.length < 10 || password.length > 128) fieldErrors.password = "Use at least 10 characters.";
  if (!SELF_SERVE_ROLES.includes(role as (typeof SELF_SERVE_ROLES)[number])) fieldErrors.role = "Choose an account type.";
  if (!terms) fieldErrors.terms = "Please accept the Terms and Privacy Policy.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, role, callbackURL: "/welcome" },
      headers: await headers(),
    });
  } catch (e) {
    if (isAPIError(e) && e.status === "UNPROCESSABLE_ENTITY") {
      return { fieldErrors: { email: "An account with this email already exists. Log in instead." }, values };
    }
    console.error("[auth] sign-up failed", e);
    return { error: messageFrom(e, "We couldn't create your account. Please try again."), values };
  }
  redirect("/verify-email");
}

export async function signInAction(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { email };
  if (!EMAIL.test(email) || !password) return { error: "Enter your email and password.", values };

  let role: Role;
  try {
    const res = await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
    role = ((res.user as { role?: string }).role ?? "creator") as Role;
  } catch (e) {
    if (isAPIError(e) && e.status === "FORBIDDEN") {
      return { error: "Please confirm your email first. We've sent you a new link.", values };
    }
    // Same message for unknown email and wrong password.
    return { error: "That email and password don't match.", values };
  }
  redirect(safeNext(str(form, "next")) ?? roleHome[role]);
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

export async function forgotPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const email = str(form, "email").toLowerCase();
  if (!EMAIL.test(email)) return { fieldErrors: { email: "Enter a valid email address." }, values: { email } };
  try {
    await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" }, headers: await headers() });
  } catch (e) {
    console.error("[auth] password reset request failed", e);
  }
  // Same answer whether or not the account exists.
  return { ok: "If an account exists for that email, we've sent a reset link." };
}

export async function resetPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const token = str(form, "token");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (!token) return { error: "This reset link is invalid. Request a new one." };
  if (password.length < 10 || password.length > 128) return { fieldErrors: { password: "Use at least 10 characters." } };
  if (password !== confirm) return { fieldErrors: { confirm: "The passwords don't match." } };
  try {
    await auth.api.resetPassword({ body: { newPassword: password, token }, headers: await headers() });
  } catch (e) {
    return { error: messageFrom(e, "This reset link has expired. Request a new one.") };
  }
  redirect("/login?reset=1");
}

export async function brandOnboardingAction(_: FormState, form: FormData): Promise<FormState> {
  const s = await getSession();
  if (!s || s.user.role !== "brand") redirect("/login");

  const brandName = str(form, "brandName");
  const website = str(form, "website");
  const fieldErrors: Record<string, string> = {};
  if (brandName.length < 2 || brandName.length > 60) fieldErrors.brandName = "Enter your brand name.";
  if (website) {
    try {
      const u = new URL(website);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    } catch {
      fieldErrors.website = "Enter a full web address starting with https://";
    }
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: { brandName, website } };

  await db
    .insert(schema.brandProfiles)
    .values({ ownerId: s.user.id, brandName, website: website || null, contactName: s.user.name })
    .onConflictDoNothing();
  redirect("/brand/dashboard");
}
