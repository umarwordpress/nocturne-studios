import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth, type Role } from "./auth";
import { db, schema } from "./db";

export const roleHome: Record<Role, string> = {
  creator: "/creator/dashboard",
  brand: "/brand/dashboard",
  admin: "/admin",
};

/** One session lookup per request, however many components ask. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/**
 * The real authorization check. Every protected layout, page and server action calls
 * this; the proxy's cookie check is only a fast redirect, not security.
 */
export async function requireUser(role: Role) {
  const s = await getSession();
  if (!s) redirect("/login");
  const userRole = (s.user.role ?? "creator") as Role;
  if (userRole !== role) redirect(roleHome[userRole]);
  return { ...s.user, role: userRole };
}

export type CurrentUser = Awaited<ReturnType<typeof requireUser>>;

/** Creator profile, created on first visit so sign-up never leaves a user half set up. */
export const requireCreator = cache(async () => {
  const user = await requireUser("creator");
  let profile = await db.query.creatorProfiles.findFirst({ where: eq(schema.creatorProfiles.userId, user.id) });
  if (!profile) {
    [profile] = await db
      .insert(schema.creatorProfiles)
      .values({ userId: user.id, displayName: user.name })
      .onConflictDoNothing()
      .returning();
    profile ??= await db.query.creatorProfiles.findFirst({ where: eq(schema.creatorProfiles.userId, user.id) });
  }
  return { user, profile: profile! };
});

/** Brand profile, or null when the brand hasn't finished onboarding yet. */
export const getBrandForUser = cache(async (userId: string) =>
  db.query.brandProfiles.findFirst({ where: eq(schema.brandProfiles.ownerId, userId) }),
);

export const requireBrand = cache(async () => {
  const user = await requireUser("brand");
  const brand = await getBrandForUser(user.id);
  if (!brand) redirect("/onboarding/brand");
  return { user, brand };
});
