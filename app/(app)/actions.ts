"use server";

// Every write in the workspace. Each action re-checks the session and role itself:
// a server action is a public endpoint, whatever page rendered the button.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { youtubeVideoId } from "@/lib/earnings";
import { syncVideos } from "@/lib/video-sync";
import { liveStatus, toCampaignRow, validateCampaign, type CampaignValues } from "@/lib/campaign-schema";
import { requireBrand, requireCreator, requireUser } from "@/lib/session";

export type ActionState = {
  ok?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>; // echoed back so a failed submit keeps what was typed
} | null;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);
const PHONE = /^\+?[0-9 ()-]{7,20}$/;

/** Postgres unique_violation. Drizzle wraps driver errors, so the code may sit on `cause`. */
function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

function validUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// ---------- Creator ----------

export async function joinCampaignAction(campaignId: string): Promise<ActionState> {
  const { user } = await requireCreator();
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  const c = await db.query.campaigns.findFirst({ where: eq(schema.campaigns.id, campaignId) });
  if (!c || liveStatus(c) !== "Active") return { error: "This campaign isn't open for new creators." };
  await db.insert(schema.campaignJoins).values({ campaignId, creatorId: user.id }).onConflictDoNothing();
  revalidatePath("/creator", "layout");
  return { ok: "You've joined. Publish your video, then submit its link." };
}

export async function submitVideoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const campaignId = str(form, "campaignId");
  const url = str(form, "url");
  const videoId = youtubeVideoId(url);
  const values = { campaignId, url };
  if (!isUuid(campaignId)) return { fieldErrors: { campaignId: "Choose a campaign." }, values };
  if (!videoId) return { fieldErrors: { url: "Paste a YouTube video link, for example https://youtu.be/…" }, values };

  const c = await db.query.campaigns.findFirst({ where: eq(schema.campaigns.id, campaignId) });
  if (!c || liveStatus(c) !== "Active") return { error: "This campaign isn't accepting videos.", values };
  const joined = await db.query.campaignJoins.findFirst({
    where: and(eq(schema.campaignJoins.campaignId, campaignId), eq(schema.campaignJoins.creatorId, user.id)),
  });
  if (!joined) return { error: "Join the campaign before submitting a video.", values };

  let submissionId: string;
  try {
    [{ id: submissionId }] = await db.insert(schema.videoSubmissions).values({
      campaignId,
      creatorId: user.id,
      platform: "YouTube",
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      status: "Under review",
      syncOk: true,
    }).returning({ id: schema.videoSubmissions.id });
  } catch (e) {
    // Unique index on (platform, video_id): one video can earn from one campaign only.
    if (isUniqueViolation(e)) return { fieldErrors: { url: "This video has already been submitted." }, values };
    throw e;
  }
  // Baseline reading: only views gained after submission count. A failure is recorded on the row and retried by the cron.
  const sync = await syncVideos([submissionId]);
  revalidatePath("/creator", "layout");
  return {
    ok: sync.synced
      ? "Video submitted. Views are now being tracked."
      : "Video submitted, but we couldn't read it from YouTube yet. We'll keep retrying; make sure it's public.",
  };
}

export async function updateCreatorProfileAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const fullName = str(form, "fullName");
  const displayName = str(form, "displayName");
  const phone = str(form, "phone");
  const country = str(form, "country");
  const currency = str(form, "currency");
  const bio = str(form, "bio");
  const fe: Record<string, string> = {};
  if (fullName.length < 2 || fullName.length > 80) fe.fullName = "Enter your full name.";
  if (displayName.length < 2 || displayName.length > 60) fe.displayName = "Enter a display name.";
  if (phone && !PHONE.test(phone)) fe.phone = "Use digits, spaces and an optional +.";
  if (currency !== "USD" && currency !== "PKR") fe.currency = "Choose USD or PKR.";
  if (country.length > 60) fe.country = "Choose a country.";
  if (bio.length > 160) fe.bio = "Keep it under 160 characters.";
  if (Object.keys(fe).length) return { fieldErrors: fe };

  await db.transaction(async (tx) => {
    await tx.update(schema.user).set({ name: fullName }).where(eq(schema.user.id, user.id));
    await tx
      .update(schema.creatorProfiles)
      .set({ displayName, phone: phone || null, country: country || null, currency: currency as "USD" | "PKR", bio: bio || null })
      .where(eq(schema.creatorProfiles.userId, user.id));
  });
  revalidatePath("/creator", "layout");
  return { ok: "Profile saved." };
}

// ---------- Brand ----------

function campaignValues(form: FormData): CampaignValues {
  return {
    title: str(form, "title"),
    summary: str(form, "summary"),
    currency: str(form, "currency") as CampaignValues["currency"],
    rate: str(form, "rate"),
    budget: str(form, "budget"),
    cap: str(form, "cap"),
    startsAt: str(form, "startsAt"),
    endsAt: str(form, "endsAt"),
    eligibility: String(form.get("eligibility") ?? ""),
    guidelines: String(form.get("guidelines") ?? ""),
    prohibited: String(form.get("prohibited") ?? ""),
  };
}

export async function createCampaignAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { brand } = await requireBrand();
  const intent = str(form, "intent") === "draft" ? "draft" : "submit";
  const values = campaignValues(form);
  const errors = validateCampaign(values, Date.now());
  if (Object.keys(errors).length) return { fieldErrors: errors as Record<string, string> };

  const [row] = await db
    .insert(schema.campaigns)
    .values({
      ...toCampaignRow(values),
      brandId: brand.id,
      status: intent === "draft" ? "Draft" : "Pending approval",
      submittedForApprovalAt: intent === "draft" ? null : new Date(),
    })
    .returning({ id: schema.campaigns.id });
  revalidatePath("/brand", "layout");
  revalidatePath("/admin", "layout");
  redirect(`/brand/campaigns/${row.id}`);
}

export async function submitDraftAction(campaignId: string): Promise<ActionState> {
  const { brand } = await requireBrand();
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  const res = await db
    .update(schema.campaigns)
    .set({ status: "Pending approval", submittedForApprovalAt: new Date(), rejectionReason: null })
    .where(
      and(
        eq(schema.campaigns.id, campaignId),
        eq(schema.campaigns.brandId, brand.id),
        eq(schema.campaigns.status, "Draft"),
      ),
    )
    .returning({ id: schema.campaigns.id });
  if (!res.length) return { error: "Only your own drafts can be submitted." };
  revalidatePath("/brand", "layout");
  revalidatePath("/admin", "layout");
  return { ok: "Submitted for approval." };
}

export async function updateBrandProfileAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user, brand } = await requireBrand();
  const v = {
    brandName: str(form, "brandName"),
    legalName: str(form, "legalName"),
    website: str(form, "website"),
    description: str(form, "description"),
    contactName: str(form, "contactName"),
    phone: str(form, "phone"),
    country: str(form, "country"),
  };
  const fe: Record<string, string> = {};
  if (v.brandName.length < 2 || v.brandName.length > 60) fe.brandName = "Enter your brand name.";
  if (v.legalName.length > 120) fe.legalName = "Keep it under 120 characters.";
  if (v.website && !validUrl(v.website)) fe.website = "Enter a full web address starting with https://";
  if (v.description.length > 280) fe.description = "Keep it under 280 characters.";
  if (v.contactName.length < 2 || v.contactName.length > 80) fe.contactName = "Enter a contact person.";
  if (v.phone && !PHONE.test(v.phone)) fe.phone = "Use digits, spaces and an optional +.";
  if (Object.keys(fe).length) return { fieldErrors: fe };

  // A verified brand changing its legal name goes back to review.
  const legalChanged = (brand.legalName ?? "") !== v.legalName;
  await db
    .update(schema.brandProfiles)
    .set({
      brandName: v.brandName,
      legalName: v.legalName || null,
      website: v.website || null,
      description: v.description || null,
      contactName: v.contactName,
      phone: v.phone || null,
      country: v.country || null,
      ...(legalChanged && brand.verification === "Verified" ? { verification: "Pending" as const } : {}),
    })
    .where(and(eq(schema.brandProfiles.id, brand.id), eq(schema.brandProfiles.ownerId, user.id)));
  revalidatePath("/brand", "layout");
  return { ok: legalChanged && brand.verification === "Verified" ? "Saved. Your legal name change is back in review." : "Profile saved." };
}

// ---------- Admin ----------

export async function reviewCampaignAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const campaignId = str(form, "campaignId");
  const decision = str(form, "decision");
  const reason = str(form, "reason");
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  if (decision !== "approve" && decision !== "reject") return { error: "Choose approve or reject." };
  if (decision === "reject" && (reason.length < 10 || reason.length > 1000)) {
    return { fieldErrors: { reason: "Give the brand a reason they can act on (10 characters minimum)." } };
  }

  const result = await db.transaction(async (tx) => {
    const [c] = await tx.select().from(schema.campaigns).where(eq(schema.campaigns.id, campaignId)).for("update");
    if (!c || c.status !== "Pending approval") return { error: "This campaign is no longer waiting for approval." };
    if (decision === "approve" && c.endsAt.getTime() <= Date.now()) {
      return { error: "This campaign's end date has passed. Reject it and ask the brand to choose new dates." };
    }
    const status = decision === "reject" ? "Rejected" : c.startsAt.getTime() > Date.now() ? "Scheduled" : "Active";
    const now = new Date();
    await tx
      .update(schema.campaigns)
      .set({ status, reviewedAt: now, reviewedBy: admin.id, rejectionReason: decision === "reject" ? reason : null })
      .where(eq(schema.campaigns.id, campaignId));
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: decision === "approve" ? "campaign.approve" : "campaign.reject",
      entityType: "campaign",
      entityId: campaignId,
      reason: reason || null,
      before: { status: c.status },
      after: { status },
    });
    return { ok: decision === "approve" ? `Approved. The campaign is now ${status}.` : "Rejected. The brand can see your reason." };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/brand", "layout");
  revalidatePath("/creator", "layout");
  return result;
}

export async function updateAdminProfileAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const fullName = str(form, "fullName");
  if (fullName.length < 2 || fullName.length > 80) return { fieldErrors: { fullName: "Enter your full name." } };
  await db.update(schema.user).set({ name: fullName }).where(eq(schema.user.id, admin.id));
  revalidatePath("/admin", "layout");
  return { ok: "Profile saved." };
}
