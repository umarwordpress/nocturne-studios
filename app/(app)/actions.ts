"use server";

// Every write in the workspace. Each action re-checks the session and role itself:
// a server action is a public endpoint, whatever page rendered the button.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { checkEarningApproval, checkWithdrawal, parseMoneyToMinor } from "@/lib/earnings";
import { imageType, isManual, MAX_PROOF_BYTES, parseVideoUrl, parseViews } from "@/lib/platforms";
import { getCampaign, getPlatformSettings, getWallets } from "@/lib/data";
import { validatePayout } from "@/lib/payout";
import { syncVideos } from "@/lib/video-sync";
import { assetsError, countries, DEFAULT_COUNTRY, lines, liveStatus, rateCountries, toCampaignRow, validateCampaign, validateSettings, type CampaignValues } from "@/lib/campaign-schema";
import { requireBrand, requireCreator, requireUser } from "@/lib/session";
import { formatMoney, formatNumber } from "@/lib/format";
import { notify } from "@/lib/email";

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
  const { user, profile } = await requireCreator();
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  const c = await db.query.campaigns.findFirst({ where: eq(schema.campaigns.id, campaignId) });
  if (!c || liveStatus(c) !== "Active") return { error: "This campaign isn't open for new creators." };
  const [row] = await db
    .insert(schema.campaignJoins)
    .values({ campaignId, creatorId: user.id, country: profile.country ?? DEFAULT_COUNTRY })
    .onConflictDoNothing()
    .returning({ status: schema.campaignJoins.status });
  if (!row) return { error: "You've already asked to join this campaign." };
  const brand = await db.query.brandProfiles.findFirst({ where: eq(schema.brandProfiles.id, c.brandId) });
  if (brand) {
    notify(
      brand.ownerId,
      `New join request: ${c.title}`,
      `${user.name} asked to join "${c.title}". Approve or decline the request on the campaign page.`,
    );
  }
  revalidatePath("/creator", "layout");
  revalidatePath("/brand", "layout");
  return { ok: "Request sent. You can submit videos once the brand approves you." };
}

/** Reads the views + screenshot pair that manual platforms need. */
async function readViewReport(form: FormData) {
  const views = parseViews(str(form, "views"));
  const file = form.get("proof");
  const fe: Record<string, string> = {};
  if (views === null) fe.views = "Enter the view count shown in your insights, e.g. 12500.";
  let proof: Buffer | null = null;
  let proofType: string | null = null;
  if (!(file instanceof File) || file.size === 0) fe.proof = "Attach a screenshot of the video's insights showing the views.";
  else if (file.size > MAX_PROOF_BYTES) fe.proof = "The screenshot must be 3 MB or smaller.";
  else {
    proof = Buffer.from(await file.arrayBuffer());
    proofType = imageType(proof);
    if (!proofType) fe.proof = "Upload a PNG, JPEG or WebP screenshot.";
  }
  return Object.keys(fe).length ? { fieldErrors: fe } : { report: { views: views!, proof: proof!, proofType: proofType! } };
}

export async function submitVideoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const campaignId = str(form, "campaignId");
  const values = { campaignId, url: str(form, "url"), views: str(form, "views") };
  if (!isUuid(campaignId)) return { fieldErrors: { campaignId: "Choose a campaign." }, values };
  const video = parseVideoUrl(values.url);
  if ("error" in video) return { fieldErrors: { url: video.error }, values };

  const c = await db.query.campaigns.findFirst({ where: eq(schema.campaigns.id, campaignId) });
  if (!c || liveStatus(c) !== "Active") return { error: "This campaign isn't accepting videos.", values };
  if (!c.platforms.includes(video.platform)) {
    return { fieldErrors: { url: `This campaign accepts ${c.platforms.join(", ")} videos only.` }, values };
  }
  const joined = await db.query.campaignJoins.findFirst({
    where: and(eq(schema.campaignJoins.campaignId, campaignId), eq(schema.campaignJoins.creatorId, user.id)),
  });
  if (joined?.status !== "Approved") {
    return { error: joined ? "The brand hasn't approved you for this campaign yet." : "Join the campaign before submitting a video.", values };
  }

  // Manual platforms need the starting view count now: it is the baseline earnings are measured from.
  const manual = isManual(video.platform);
  const read = manual ? await readViewReport(form) : null;
  if (read?.fieldErrors) return { fieldErrors: read.fieldErrors, values };

  let submissionId: string;
  try {
    submissionId = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(schema.videoSubmissions)
        .values({ campaignId, creatorId: user.id, ...video, status: "Under review", syncOk: true })
        .returning({ id: schema.videoSubmissions.id });
      if (read?.report) await tx.insert(schema.viewReports).values({ submissionId: row.id, ...read.report });
      return row.id;
    });
  } catch (e) {
    // Unique index on (platform, video_id): one video can earn from one campaign only.
    if (isUniqueViolation(e)) return { fieldErrors: { url: "This video has already been submitted." }, values };
    throw e;
  }
  revalidatePath("/creator", "layout");
  revalidatePath("/admin", "layout");
  if (manual) return { ok: "Video submitted. We'll verify your starting views from the screenshot." };

  // Baseline reading: only views gained after submission count. A failure is recorded on the row and retried by the cron.
  const sync = await syncVideos([submissionId]);
  return {
    ok: sync.synced
      ? "Video submitted. Views are now being tracked."
      : "Video submitted, but we couldn't read it from YouTube yet. We'll keep retrying; make sure it's public.",
  };
}

export async function submitViewReportAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const submissionId = str(form, "submissionId");
  const values = { submissionId, views: str(form, "views") };
  if (!isUuid(submissionId)) return { fieldErrors: { submissionId: "Choose a video." }, values };
  const [row] = await db
    .select({ s: schema.videoSubmissions, endsAt: schema.campaigns.endsAt })
    .from(schema.videoSubmissions)
    .innerJoin(schema.campaigns, eq(schema.campaigns.id, schema.videoSubmissions.campaignId))
    .where(and(eq(schema.videoSubmissions.id, submissionId), eq(schema.videoSubmissions.creatorId, user.id)));
  if (!row || !isManual(row.s.platform)) return { fieldErrors: { submissionId: "Choose one of your videos." }, values };
  if (row.s.status === "Rejected" || row.s.status === "Final") return { error: "This video is no longer being tracked.", values };
  // Readings after the campaign ends never count (lib/earnings.ts), so don't collect them.
  if (row.endsAt.getTime() <= Date.now()) return { error: "This campaign has ended, so new view counts can't be added.", values };

  const read = await readViewReport(form);
  if (read.fieldErrors) return { fieldErrors: read.fieldErrors, values };
  await db.insert(schema.viewReports).values({ submissionId, ...read.report });
  revalidatePath("/creator/videos");
  revalidatePath("/admin", "layout");
  return { ok: "Views sent for verification. They'll count once our team checks the screenshot." };
}

export async function savePayoutAccountAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const { account, fieldErrors } = validatePayout({
    method: str(form, "method"),
    accountTitle: str(form, "accountTitle"),
    accountNumber: str(form, "accountNumber"),
    bankName: str(form, "bankName"),
  });
  if (!account) return { fieldErrors };
  await db
    .insert(schema.payoutAccounts)
    .values({ creatorId: user.id, ...account })
    .onConflictDoUpdate({ target: schema.payoutAccounts.creatorId, set: account });
  revalidatePath("/creator/withdrawals");
  return { ok: "Payout account saved. New requests will be paid here." };
}

export async function requestWithdrawalAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { user } = await requireCreator();
  const currency = str(form, "currency");
  const amountText = str(form, "amount");
  const values = { currency, amount: amountText };
  if (currency !== "USD" && currency !== "PKR") return { fieldErrors: { currency: "Choose a currency." }, values };
  const amountMinor = parseMoneyToMinor(amountText);
  if (amountMinor === null) return { fieldErrors: { amount: "Enter an amount like 2500 or 2500.50." }, values };

  return db.transaction(async (tx) => {
    // One request at a time per creator, so two quick submits can't both spend the same balance.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"withdraw:" + user.id}))`);
    const account = await tx.query.payoutAccounts.findFirst({ where: eq(schema.payoutAccounts.creatorId, user.id) });
    if (!account) return { error: "Add a payout account first.", values };
    const available = (await getWallets(user.id)).find((w) => w.currency === currency)?.available ?? 0;
    const problem = checkWithdrawal(amountMinor, available, (await getPlatformSettings()).minWithdrawalMinor[currency]);
    if (problem) return { fieldErrors: { amount: problem }, values };

    const reference = `WD-${randomBytes(4).toString("hex").toUpperCase()}`;
    const { method, accountTitle, accountNumber, bankName } = account;
    await tx.insert(schema.withdrawalRequests).values({
      creatorId: user.id,
      amountMinor,
      currency,
      method,
      reference,
      payout: { method, accountTitle, accountNumber, bankName },
    });
    revalidatePath("/creator", "layout");
    revalidatePath("/admin", "layout");
    return { ok: `Request ${reference} sent. We'll pay it to your ${method} account after review.` };
  });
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
  if (!countries.includes(country)) fe.country = "Choose a country.";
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
    countryRates: Object.fromEntries(rateCountries.map((k) => [k, str(form, `rate:${k}`)])),
    budget: str(form, "budget"),
    cap: str(form, "cap"),
    startsAt: str(form, "startsAt"),
    endsAt: str(form, "endsAt"),
    eligibility: String(form.get("eligibility") ?? ""),
    guidelines: String(form.get("guidelines") ?? ""),
    prohibited: String(form.get("prohibited") ?? ""),
    assets: String(form.get("assets") ?? ""),
    platforms: form.getAll("platforms").map(String),
  };
}

export async function createCampaignAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { brand } = await requireBrand();
  const intent = str(form, "intent") === "draft" ? "draft" : "submit";
  const values = campaignValues(form);
  const errors = validateCampaign(values, Date.now(), await getPlatformSettings());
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

export async function updateCampaignAssetsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { brand } = await requireBrand();
  const campaignId = str(form, "campaignId");
  const assets = String(form.get("assets") ?? "");
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  const error = assetsError(assets);
  if (error) return { fieldErrors: { assets: error } };
  const res = await db
    .update(schema.campaigns)
    .set({ assets: lines(assets, 1000) })
    .where(and(eq(schema.campaigns.id, campaignId), eq(schema.campaigns.brandId, brand.id)))
    .returning({ id: schema.campaigns.id });
  if (!res.length) return { error: "Only your own campaigns can be changed." };
  revalidatePath("/", "layout");
  return { ok: "Saved. Approved creators see these links on the campaign." };
}

export async function reviewJoinAction(campaignId: string, creatorId: string, decision: "approve" | "reject"): Promise<ActionState> {
  const { user, brand } = await requireBrand();
  if (decision !== "approve" && decision !== "reject") return { error: "Choose approve or decline." };
  if (!isUuid(campaignId) || !creatorId) return { error: "Request not found." };
  const c = await db.query.campaigns.findFirst({
    where: and(eq(schema.campaigns.id, campaignId), eq(schema.campaigns.brandId, brand.id)),
  });
  if (!c) return { error: "Request not found." };
  const status = decision === "approve" ? "Approved" : "Rejected";

  const done = await db.transaction(async (tx) => {
    const res = await tx
      .update(schema.campaignJoins)
      .set({ status, decidedAt: new Date() })
      .where(
        and(
          eq(schema.campaignJoins.campaignId, c.id),
          eq(schema.campaignJoins.creatorId, creatorId),
          eq(schema.campaignJoins.status, "Pending"),
        ),
      )
      .returning({ creatorId: schema.campaignJoins.creatorId });
    if (!res.length) return false;
    await tx.insert(schema.auditLogs).values({
      actorId: user.id,
      action: "campaign.join_review",
      entityType: "campaign",
      entityId: c.id,
      before: { creatorId, status: "Pending" },
      after: { creatorId, status },
    });
    return true;
  });
  if (!done) return { error: "This request was already decided." };

  notify(
    creatorId,
    decision === "approve" ? `You're in: ${c.title}` : `Join request declined: ${c.title}`,
    decision === "approve"
      ? `${brand.brandName} approved you for "${c.title}". Publish your video, then submit its link from My videos.`
      : `${brand.brandName} didn't approve your request to join "${c.title}". You can still join other campaigns.`,
  );
  revalidatePath("/brand", "layout");
  revalidatePath("/creator", "layout");
  return { ok: decision === "approve" ? "Approved." : "Declined." };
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

  const legalChanged = (brand.legalName ?? "") !== v.legalName;
  // A verified brand changing its legal name, or a rejected brand fixing its profile, goes back to review.
  const toReview = (legalChanged && brand.verification === "Verified") || brand.verification === "Rejected";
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
      ...(toReview ? { verification: "Pending" as const } : {}),
    })
    .where(and(eq(schema.brandProfiles.id, brand.id), eq(schema.brandProfiles.ownerId, user.id)));
  revalidatePath("/brand", "layout");
  return { ok: toReview ? "Saved. Your brand is back in review." : "Profile saved." };
}

const MAX_LOGO_BYTES = 1024 * 1024;

export async function uploadBrandLogoAction(_: ActionState, form: FormData): Promise<ActionState> {
  const { brand } = await requireBrand();
  const file = form.get("logo");
  if (!(file instanceof File) || file.size === 0) return { fieldErrors: { logo: "Choose an image to upload." } };
  if (file.size > MAX_LOGO_BYTES) return { fieldErrors: { logo: "The logo must be 1 MB or smaller." } };
  const image = Buffer.from(await file.arrayBuffer());
  const type = imageType(image); // trust the bytes, not the file name or browser-sent type
  if (!type) return { fieldErrors: { logo: "Upload a PNG, JPG or WebP image." } };

  await db.transaction(async (tx) => {
    await tx
      .insert(schema.brandLogos)
      .values({ brandId: brand.id, image, imageType: type })
      .onConflictDoUpdate({ target: schema.brandLogos.brandId, set: { image, imageType: type, updatedAt: new Date() } });
    await tx.update(schema.brandProfiles).set({ logoUpdatedAt: new Date() }).where(eq(schema.brandProfiles.id, brand.id));
  });
  revalidatePath("/", "layout");
  return { ok: "Logo saved. Creators see it on your campaigns." };
}

export async function removeBrandLogoAction(): Promise<ActionState> {
  const { brand } = await requireBrand();
  await db.transaction(async (tx) => {
    await tx.delete(schema.brandLogos).where(eq(schema.brandLogos.brandId, brand.id));
    await tx.update(schema.brandProfiles).set({ logoUpdatedAt: null }).where(eq(schema.brandProfiles.id, brand.id));
  });
  revalidatePath("/", "layout");
  return { ok: "Logo removed." };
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
    const b = await tx.query.brandProfiles.findFirst({ where: eq(schema.brandProfiles.id, c.brandId) });
    if (b) {
      notify(
        b.ownerId,
        decision === "approve" ? `Campaign approved: ${c.title}` : `Campaign needs changes: ${c.title}`,
        decision === "approve" ? `"${c.title}" is approved and now ${status}.` : `"${c.title}" was not approved.\n\nReason: ${reason}`,
      );
    }
    return { ok: decision === "approve" ? `Approved. The campaign is now ${status}.` : "Rejected. The brand can see your reason." };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/brand", "layout");
  revalidatePath("/creator", "layout");
  return result;
}

const NEXT_STATUS = { approve: "Approved", paid: "Paid", reject: "Rejected" } as const;
const ALLOWED_FROM: Record<keyof typeof NEXT_STATUS, string[]> = {
  approve: ["Pending"],
  paid: ["Approved", "Processing"],
  reject: ["Pending", "Approved", "Processing"],
};

/** Manual payouts: approve, then send the money outside the app, then mark Paid with the transfer ID. */
export async function processWithdrawalAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const id = str(form, "withdrawalId");
  const decision = str(form, "decision") as keyof typeof NEXT_STATUS;
  const note = str(form, "note");
  if (!isUuid(id)) return { error: "Request not found." };
  if (!(decision in NEXT_STATUS)) return { error: "Choose an action." };
  if (decision === "paid" && (note.length < 3 || note.length > 120)) {
    return { fieldErrors: { note: "Enter the transfer or transaction ID from your bank or wallet." } };
  }
  if (decision === "reject" && (note.length < 10 || note.length > 1000)) {
    return { fieldErrors: { note: "Give the creator a reason (10 characters minimum)." } };
  }

  const result = await db.transaction(async (tx) => {
    const [w] = await tx.select().from(schema.withdrawalRequests).where(eq(schema.withdrawalRequests.id, id)).for("update");
    if (!w || !ALLOWED_FROM[decision].includes(w.status)) return { error: "This request has already moved on. Refresh the page." };
    const status = NEXT_STATUS[decision];
    const now = new Date();
    await tx
      .update(schema.withdrawalRequests)
      .set({ status, adminNote: note || w.adminNote, processedBy: admin.id, processedAt: now })
      .where(eq(schema.withdrawalRequests.id, id));
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: `withdrawal.${decision}`,
      entityType: "withdrawal",
      entityId: id,
      reason: note || null,
      before: { status: w.status },
      after: { status, amountMinor: w.amountMinor, currency: w.currency },
    });
    const amount = formatMoney(w.amountMinor, w.currency);
    notify(
      w.creatorId,
      `Withdrawal ${w.reference}: ${status}`,
      decision === "paid"
        ? `${amount} has been sent to your ${w.method} account. Transfer ID: ${note}`
        : decision === "reject"
          ? `Your request for ${amount} was rejected and the amount is back in your balance.\n\nReason: ${note}`
          : `Your request for ${amount} is approved. We'll send the money shortly.`,
    );
    return { ok: `${w.reference} is now ${status}.` };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/creator", "layout");
  return result;
}

export async function reviewViewReportAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const reportId = str(form, "reportId");
  const decision = str(form, "decision");
  const reason = str(form, "reason");
  if (!isUuid(reportId)) return { error: "Report not found." };
  if (decision !== "approve" && decision !== "reject") return { error: "Choose approve or reject." };
  if (decision === "reject" && (reason.length < 10 || reason.length > 1000)) {
    return { fieldErrors: { reason: "Tell the creator what's wrong (10 characters minimum)." } };
  }

  const result = await db.transaction(async (tx) => {
    const [r] = await tx.select().from(schema.viewReports).where(eq(schema.viewReports.id, reportId)).for("update");
    if (!r || r.status !== "Pending") return { error: "This report has already been reviewed. Refresh the page." };
    const now = new Date();
    const status = decision === "approve" ? "Approved" : "Rejected";
    await tx
      .update(schema.viewReports)
      .set({ status, reason: reason || null, reviewedBy: admin.id, reviewedAt: now })
      .where(eq(schema.viewReports.id, reportId));
    if (decision === "approve") {
      // Dated when the creator reported it, so the campaign cut-off applies to when the views existed.
      await tx.insert(schema.videoMetricSnapshots).values({ submissionId: r.submissionId, at: r.submittedAt, views: r.views });
      await tx
        .update(schema.videoSubmissions)
        .set({ lastSyncAt: now, syncOk: true, syncError: null })
        .where(eq(schema.videoSubmissions.id, r.submissionId));
    } else {
      await tx
        .update(schema.videoSubmissions)
        .set({ syncOk: false, syncError: `View report rejected: ${reason}` })
        .where(eq(schema.videoSubmissions.id, r.submissionId));
    }
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: `view_report.${decision}`,
      entityType: "view_report",
      entityId: reportId,
      reason: reason || null,
      before: { status: r.status },
      after: { status, views: r.views, submissionId: r.submissionId },
    });
    if (decision === "reject") {
      const v = await tx.query.videoSubmissions.findFirst({ where: eq(schema.videoSubmissions.id, r.submissionId) });
      if (v) {
        notify(
          v.creatorId,
          "Your view report was not accepted",
          `We couldn't verify the views you reported for ${v.url}.\n\nReason: ${reason}\n\nYou can send a new screenshot from Videos.`,
        );
      }
    }
    return { ok: decision === "approve" ? `Approved ${r.views.toLocaleString("en-US")} views.` : "Rejected. The creator can see your reason." };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/creator", "layout");
  return result;
}

/** Approve (at the calculated amount), adjust (at an amount the admin sets) or reject a video's earning. */
export async function reviewEarningAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const submissionId = str(form, "submissionId");
  const decision = str(form, "decision");
  const reason = str(form, "reason");
  if (!isUuid(submissionId)) return { error: "Video not found." };
  if (decision !== "approve" && decision !== "adjust" && decision !== "reject") return { error: "Choose an action." };
  const adjusted = decision === "adjust" ? parseMoneyToMinor(str(form, "amount")) : null;
  if (decision === "adjust" && adjusted === null) return { fieldErrors: { amount: "Enter an amount like 25 or 25.50." } };
  if (decision !== "approve" && (reason.length < 10 || reason.length > 1000)) {
    return { fieldErrors: { reason: "Tell the creator why (10 characters minimum)." } };
  }

  const result = await db.transaction(async (tx) => {
    const [sub] = await tx.select().from(schema.videoSubmissions).where(eq(schema.videoSubmissions.id, submissionId));
    if (!sub) return { error: "Video not found." };
    // Lock the campaign so two approvals can't both fit in the same remaining budget.
    const [c] = await tx.select().from(schema.campaigns).where(eq(schema.campaigns.id, sub.campaignId)).for("update");
    const [s] = await tx.select().from(schema.videoSubmissions).where(eq(schema.videoSubmissions.id, submissionId)).for("update");
    if (s.earningStatus !== "Estimated" && s.earningStatus !== "Pending") {
      return { error: "This earning has already been reviewed. Refresh the page." };
    }
    if (s.status === "Rejected") return { error: "This video was rejected, so it has no earning to approve." };

    const status = decision === "approve" ? "Approved" : decision === "adjust" ? "Adjusted" : "Rejected";
    const calculated = (await getCampaign(c.id))?.submissions.find((x) => x.id === s.id)?.calculatedMinor ?? 0;
    const amount = decision === "approve" ? calculated : decision === "adjust" ? adjusted! : 0;
    if (decision !== "reject") {
      const [{ total }] = await tx
        .select({ total: sql<string>`coalesce(sum(${schema.videoSubmissions.approvedMinor}), 0)` })
        .from(schema.videoSubmissions)
        .where(
          and(
            eq(schema.videoSubmissions.campaignId, c.id),
            inArray(schema.videoSubmissions.earningStatus, ["Approved", "Adjusted"]),
          ),
        );
      const pendingReports = await tx.$count(
        schema.viewReports,
        and(eq(schema.viewReports.submissionId, s.id), eq(schema.viewReports.status, "Pending")),
      );
      const problem = checkEarningApproval({
        amountMinor: amount,
        campaignEnded: c.endsAt.getTime() <= Date.now(),
        pendingReports,
        approvedInCampaignMinor: Number(total) + c.spentOffsetMinor,
        budgetMinor: c.budgetMinor,
      });
      if (problem) return decision === "adjust" ? { fieldErrors: { amount: problem } } : { error: problem };
    } else if (c.endsAt.getTime() > Date.now()) {
      return { error: "Earnings can be reviewed only after the campaign ends." };
    }

    await tx
      .update(schema.videoSubmissions)
      .set({
        earningStatus: status,
        approvedMinor: decision === "reject" ? null : amount,
        status: decision === "reject" ? s.status : "Final",
        rejectionReason: decision === "reject" ? reason : s.rejectionReason,
      })
      .where(eq(schema.videoSubmissions.id, s.id));
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: `earning.${decision}`,
      entityType: "video_submission",
      entityId: s.id,
      reason: reason || null,
      before: { earningStatus: s.earningStatus, calculatedMinor: calculated },
      after: { earningStatus: status, approvedMinor: decision === "reject" ? null : amount, currency: c.currency },
    });
    notify(
      s.creatorId,
      `Earning ${status.toLowerCase()}: ${c.title}`,
      decision === "reject"
        ? `Your earning for ${s.url} was rejected.\n\nReason: ${reason}`
        : `${formatMoney(amount, c.currency)} for ${s.url} is ${status.toLowerCase()} and can be withdrawn.${reason ? `\n\nNote: ${reason}` : ""}`,
    );
    return { ok: decision === "reject" ? "Rejected. The creator can see your reason." : `${status}. It now counts toward the creator's balance.` };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/creator", "layout");
  revalidatePath("/brand", "layout");
  return result;
}

export async function updatePlatformSettingsAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const { settings, fieldErrors } = validateSettings({
    minUsd: str(form, "minUsd"),
    minPkr: str(form, "minPkr"),
    minDays: str(form, "minDays"),
    maxDays: str(form, "maxDays"),
  });
  if (!settings) return { fieldErrors };
  const before = await getPlatformSettings();
  const row = {
    minWithdrawalUsdMinor: settings.minWithdrawalMinor.USD,
    minWithdrawalPkrMinor: settings.minWithdrawalMinor.PKR,
    minCampaignDays: settings.minDays,
    maxCampaignDays: settings.maxDays,
    updatedBy: admin.id,
  };
  await db.transaction(async (tx) => {
    await tx.insert(schema.platformSettings).values({ id: 1, ...row }).onConflictDoUpdate({ target: schema.platformSettings.id, set: row });
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: "settings.update",
      entityType: "platform_settings",
      entityId: "1",
      before,
      after: settings,
    });
  });
  revalidatePath("/", "layout");
  return { ok: "Platform settings saved. They apply to new campaigns and withdrawal requests." };
}

const AVG_VIEWS_PER_CREATOR = 5000;

export async function setCampaignSpentAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const campaignId = str(form, "campaignId");
  const amount = parseMoneyToMinor(str(form, "spent"));
  // Each count may be left empty to estimate it; see below.
  const raw = { participants: 6, reported: 12, eligible: 12, videos: 6 };
  const given: Partial<Record<keyof typeof raw, number>> = {};
  if (!isUuid(campaignId)) return { error: "Campaign not found." };
  if (amount === null) return { fieldErrors: { spent: "Enter an amount like 30 or 30.50." } };
  for (const [name, digits] of Object.entries(raw) as [keyof typeof raw, number][]) {
    const v = str(form, name);
    if (!v) continue;
    if (!new RegExp(`^\\d{1,${digits}}$`).test(v)) return { fieldErrors: { [name]: "Enter a whole number, or leave it empty." } };
    given[name] = Number(v);
  }

  const result = await db.transaction(async (tx) => {
    const [c] = await tx.select().from(schema.campaigns).where(eq(schema.campaigns.id, campaignId)).for("update");
    if (!c) return { error: "Campaign not found." };
    // Already-approved earnings plus this amount must still fit in the budget.
    const [{ approved }] = await tx
      .select({ approved: sql<string>`coalesce(sum(${schema.videoSubmissions.approvedMinor}), 0)` })
      .from(schema.videoSubmissions)
      .where(
        and(
          eq(schema.videoSubmissions.campaignId, c.id),
          inArray(schema.videoSubmissions.earningStatus, ["Approved", "Adjusted"]),
        ),
      );
    const room = c.budgetMinor - Number(approved);
    if (amount > room) {
      return { fieldErrors: { spent: `Can't be more than ${formatMoney(room, c.currency)} (budget minus approved earnings).` } };
    }
    // Left empty: eligible views are what the amount buys at the base rate, reported views match them,
    // each creator brings ~5,000 views and one video.
    const eligible = given.eligible ?? Math.round((amount * 1000) / c.rateMinor);
    const reported = given.reported ?? eligible;
    const people = given.participants ?? Math.round(eligible / AVG_VIEWS_PER_CREATOR);
    const videos = given.videos ?? people;
    const after = { spentOffsetMinor: amount, participantsOffset: people, viewsOffset: reported, eligibleOffset: eligible, videosOffset: videos };
    await tx.update(schema.campaigns).set(after).where(eq(schema.campaigns.id, c.id));
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: "campaign.spent_offset",
      entityType: "campaign",
      entityId: c.id,
      before: {
        spentOffsetMinor: c.spentOffsetMinor,
        participantsOffset: c.participantsOffset,
        viewsOffset: c.viewsOffset,
        eligibleOffset: c.eligibleOffset,
        videosOffset: c.videosOffset,
      },
      after: { ...after, currency: c.currency },
    });
    const est = (k: keyof typeof raw) => (given[k] === undefined ? " (estimated)" : "");
    return {
      ok: `Saved: ${formatMoney(amount, c.currency)} already used of ${formatMoney(c.budgetMinor, c.currency)}, ${people} ${people === 1 ? "participant" : "participants"}${est("participants")}, ${formatNumber(reported)} reported views${est("reported")}, ${formatNumber(eligible)} eligible views${est("eligible")}, ${videos} ${videos === 1 ? "video" : "videos"}${est("videos")}.`,
    };
  });
  if (result.ok) revalidatePath("/", "layout");
  return result;
}

export async function reviewBrandAction(_: ActionState, form: FormData): Promise<ActionState> {
  const admin = await requireUser("admin");
  const brandId = str(form, "brandId");
  const decision = str(form, "decision");
  const reason = str(form, "reason");
  if (!isUuid(brandId)) return { error: "Brand not found." };
  if (decision !== "approve" && decision !== "reject") return { error: "Choose approve or reject." };
  if (decision === "reject" && (reason.length < 10 || reason.length > 1000)) {
    return { fieldErrors: { reason: "Tell the brand what to fix (10 characters minimum)." } };
  }
  const result = await db.transaction(async (tx) => {
    const [b] = await tx.select().from(schema.brandProfiles).where(eq(schema.brandProfiles.id, brandId)).for("update");
    if (!b || b.verification !== "Pending") return { error: "This brand has already been reviewed. Refresh the page." };
    const verification = decision === "approve" ? "Verified" : "Rejected";
    await tx.update(schema.brandProfiles).set({ verification }).where(eq(schema.brandProfiles.id, brandId));
    await tx.insert(schema.auditLogs).values({
      actorId: admin.id,
      action: `brand.${decision}`,
      entityType: "brand",
      entityId: brandId,
      reason: reason || null,
      before: { verification: b.verification },
      after: { verification },
    });
    notify(
      b.ownerId,
      decision === "approve" ? "Your brand is verified" : "Brand verification needs changes",
      decision === "approve"
        ? `${b.brandName} is now verified on Nocturne Media.`
        : `We couldn't verify ${b.brandName}.\n\nReason: ${reason}\n\nUpdate your brand profile and it will go back to review.`,
    );
    return { ok: decision === "approve" ? `${b.brandName} is verified.` : "Rejected. The brand has been emailed your reason." };
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/brand", "layout");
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
