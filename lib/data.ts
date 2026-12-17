import "server-only";
// Every dashboard read goes through here. Rows come from Postgres; derived numbers
// (eligible views, earnings, balances) come from the tested rules in lib/earnings.ts.

import { and, count, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db, schema } from "./db";
import { earningMinor, eligibleViews, reportedViews, type Snapshot } from "./earnings";
import type { Currency } from "./format";
import { DEFAULT_LIMITS, liveStatus, rateFor, type PlatformSettings } from "./campaign-schema";

const { campaigns, brandProfiles, videoSubmissions, videoMetricSnapshots, campaignJoins, withdrawalRequests, user } = schema;

const DEFAULT_MIN_WITHDRAWAL: Record<Currency, number> = { USD: 1000, PKR: 200000 };

/** Admin-editable platform rules, or the defaults until an admin saves them. */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  const row = await db.query.platformSettings.findFirst();
  if (!row) return { ...DEFAULT_LIMITS, minWithdrawalMinor: DEFAULT_MIN_WITHDRAWAL };
  return {
    minDays: row.minCampaignDays,
    maxDays: row.maxCampaignDays,
    minWithdrawalMinor: { USD: row.minWithdrawalUsdMinor, PKR: row.minWithdrawalPkrMinor },
  };
}

export type CampaignStatus = (typeof schema.campaignStatuses)[number];
export type EarningStatus = (typeof videoSubmissions.$inferSelect)["earningStatus"];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("");

const iso = (d: Date | null) => (d ? d.toISOString() : null);

type CampaignRow = typeof campaigns.$inferSelect;
type SubmissionRow = typeof videoSubmissions.$inferSelect;

/** A creator looking at campaigns: rates shown are the ones they earn. */
export type Viewer = { id: string; country: string | null };

/**
 * Loads everything needed to compute metrics for a set of campaigns, in four queries.
 * With `viewer`, each campaign's rateMinor is that creator's rate: their country at join, else their profile country.
 */
async function hydrate(rows: CampaignRow[], viewer?: Viewer) {
  if (!rows.length) return [];
  const campaignIds = rows.map((c) => c.id);
  const brandIds = [...new Set(rows.map((c) => c.brandId))];

  const [brands, subs, joins] = await Promise.all([
    db.select().from(brandProfiles).where(inArray(brandProfiles.id, brandIds)),
    db.select().from(videoSubmissions).where(inArray(videoSubmissions.campaignId, campaignIds)),
    db
      .select({ id: campaignJoins.campaignId, creatorId: campaignJoins.creatorId, country: campaignJoins.country, status: campaignJoins.status })
      .from(campaignJoins)
      .where(inArray(campaignJoins.campaignId, campaignIds)),
  ]);
  const joinsBy = new Map<string, number>();
  for (const j of joins) if (j.status === "Approved") joinsBy.set(j.id, (joinsBy.get(j.id) ?? 0) + 1);
  const joinCountry = new Map(joins.map((j) => [`${j.id}:${j.creatorId}`, j.country]));
  const subIds = subs.map((s) => s.id);
  const creatorIds = [...new Set(subs.map((s) => s.creatorId))];
  const [snaps, creators] = await Promise.all([
    subIds.length
      ? db.select().from(videoMetricSnapshots).where(inArray(videoMetricSnapshots.submissionId, subIds))
      : Promise.resolve([]),
    creatorIds.length
      ? db
          .select({ id: user.id, name: user.name, channel: schema.creatorProfiles.displayName, country: schema.creatorProfiles.country })
          .from(user)
          .leftJoin(schema.creatorProfiles, eq(schema.creatorProfiles.userId, user.id))
          .where(inArray(user.id, creatorIds))
      : Promise.resolve([]),
  ]);

  const snapsBy = new Map<string, Snapshot[]>();
  for (const s of snaps) {
    const list = snapsBy.get(s.submissionId) ?? [];
    list.push({ at: s.at.toISOString(), views: s.views });
    snapsBy.set(s.submissionId, list);
  }
  const brandBy = new Map(brands.map((b) => [b.id, b]));
  const creatorBy = new Map(creators.map((c) => [c.id, c]));

  return rows.map((c) => {
    const campaign = toCampaign(c);
    const b = brandBy.get(c.brandId)!;
    const brand = {
      id: b.id,
      name: b.brandName,
      initials: initials(b.brandName),
      verified: b.verification === "Verified",
      logoUrl: brandLogoUrl(b),
    };
    const submissions = subs
      .filter((s) => s.campaignId === c.id)
      .map((s) => {
        const creator = creatorBy.get(s.creatorId);
        // The country saved at join sets the rate; the profile country covers videos without one.
        const country = joinCountry.get(`${c.id}:${s.creatorId}`) ?? creator?.country;
        return toSubmission(s, campaign, brand, creator, country, snapsBy.get(s.id) ?? []);
      })
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
    const counted = submissions.filter((s) => s.earningStatus !== "Rejected");
    const sum = (list: typeof submissions) => list.reduce((t, s) => t + s.earningMinor, 0);
    // Budget an admin marked as already used counts as spent and approved.
    const estimatedSpend = c.spentOffsetMinor + sum(counted);
    return {
      ...campaign,
      ...(viewer && { rateMinor: rateFor(c, joinCountry.get(`${c.id}:${viewer.id}`) ?? viewer.country) }),
      brand,
      submissions,
      // Approved creators, plus those an admin recorded from before the platform.
      participants: c.participantsOffset + (joinsBy.get(c.id) ?? 0),
      // Plus what an admin recorded from before the platform.
      reported: c.viewsOffset + submissions.reduce((t, s) => t + s.reported, 0),
      eligible: c.eligibleOffset + submissions.reduce((t, s) => t + s.eligible, 0),
      videos: c.videosOffset + submissions.length,
      estimatedSpend,
      approvedSpend:
        c.spentOffsetMinor + sum(counted.filter((s) => s.earningStatus === "Approved" || s.earningStatus === "Adjusted")),
      remainingBudget: Math.max(0, c.budgetMinor - estimatedSpend),
    };
  });
}

export const brandLogoUrl = (b: { id: string; logoUpdatedAt: Date | null }) =>
  b.logoUpdatedAt ? `/api/brand-logo/${b.id}?v=${b.logoUpdatedAt.getTime()}` : null;

function toCampaign(c: CampaignRow) {
  return {
    ...c,
    status: liveStatus(c),
    startsAt: c.startsAt.toISOString(),
    endsAt: c.endsAt.toISOString(),
    submittedForApprovalAt: iso(c.submittedForApprovalAt),
    reviewedAt: iso(c.reviewedAt),
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    currency: c.currency as Currency,
  };
}

function toSubmission(
  s: SubmissionRow,
  campaign: ReturnType<typeof toCampaign>,
  brand: { id: string; name: string; initials: string; verified: boolean },
  creator: { id: string; name: string; channel: string | null } | undefined,
  country: string | null | undefined,
  snapshots: Snapshot[],
) {
  // Each creator earns their own country's rate.
  const rateMinor = rateFor(campaign, country);
  const eligible =
    s.status === "Rejected" ? 0 : eligibleViews(snapshots, campaign.endsAt, campaign.capViewsPerVideo ?? undefined);
  return {
    id: s.id,
    campaignId: s.campaignId,
    creatorId: s.creatorId,
    title: s.title ?? `${s.platform} video`,
    platform: s.platform,
    videoId: s.videoId,
    url: s.url,
    status: s.status,
    // Estimated becomes Pending (waiting for admin review) once the campaign has ended.
    earningStatus:
      s.earningStatus === "Estimated" && Date.parse(campaign.endsAt) <= Date.now() ? ("Pending" as const) : s.earningStatus,
    rejectionReason: s.rejectionReason ?? undefined,
    submittedAt: s.submittedAt.toISOString(),
    sync: { ok: s.syncOk, lastSuccessAt: iso(s.lastSyncAt), error: s.syncError ?? undefined },
    snapshots,
    campaign,
    brand,
    creator: { id: s.creatorId, name: creator?.name ?? "Unknown creator", channel: creator?.channel ?? "" },
    reported: snapshots.length ? reportedViews(snapshots) : 0,
    eligible,
    rateMinor,
    earningMinor: s.approvedMinor ?? earningMinor(eligible, rateMinor),
    calculatedMinor: earningMinor(eligible, rateMinor),
    currency: campaign.currency,
  };
}

export type EnrichedCampaign = Awaited<ReturnType<typeof hydrate>>[number];
export type EnrichedSubmission = EnrichedCampaign["submissions"][number];

// ---------- Campaigns ----------

/** Pass `viewer` when a creator is looking, so the rate shown is theirs. */
export async function getCampaign(id: string, viewer?: Viewer) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined; // not a uuid: avoid a Postgres cast error
  const rows = await db.select().from(campaigns).where(eq(campaigns.id, id));
  return (await hydrate(rows, viewer))[0];
}

/** What creators can browse: live and upcoming campaigns only, at the rate for the creator's country. */
export async function getMarketplace(viewer: Viewer) {
  const rows = await db
    .select()
    .from(campaigns)
    .where(or(eq(campaigns.status, "Active"), eq(campaigns.status, "Scheduled")));
  // Re-check with live status so a campaign past its end date drops out immediately.
  return (await hydrate(rows, viewer)).filter((c) => c.status === "Active" || c.status === "Scheduled");
}

// ---------- Creator ----------

export type JoinStatus = (typeof schema.joinStatuses)[number];

/** Every join request of a creator, by campaign id. */
export async function getJoinStatuses(creatorId: string) {
  const rows = await db
    .select({ id: campaignJoins.campaignId, status: campaignJoins.status })
    .from(campaignJoins)
    .where(eq(campaignJoins.creatorId, creatorId));
  return new Map<string, JoinStatus>(rows.map((r) => [r.id, r.status]));
}

/** Campaigns the brand has let this creator into: the ones they can submit videos to. */
export async function getJoinedCampaignIds(creatorId: string) {
  const all = await getJoinStatuses(creatorId);
  return new Set([...all].filter(([, s]) => s === "Approved").map(([id]) => id));
}

/** Join requests for one campaign, newest first, for its brand to review. */
export async function getCampaignJoins(campaignId: string) {
  return db
    .select({
      creatorId: campaignJoins.creatorId,
      status: campaignJoins.status,
      joinedAt: campaignJoins.joinedAt,
      name: user.name,
      channel: schema.creatorProfiles.displayName,
    })
    .from(campaignJoins)
    .innerJoin(user, eq(user.id, campaignJoins.creatorId))
    .leftJoin(schema.creatorProfiles, eq(schema.creatorProfiles.userId, campaignJoins.creatorId))
    .where(eq(campaignJoins.campaignId, campaignId))
    .orderBy(desc(campaignJoins.joinedAt));
}

export async function getCreatorSubmissions(creatorId: string) {
  const mine = await db
    .selectDistinct({ id: videoSubmissions.campaignId })
    .from(videoSubmissions)
    .where(eq(videoSubmissions.creatorId, creatorId));
  if (!mine.length) return [];
  const rows = await db.select().from(campaigns).where(inArray(campaigns.id, mine.map((m) => m.id)));
  return (await hydrate(rows))
    .flatMap((c) => c.submissions)
    .filter((s) => s.creatorId === creatorId)
    .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
}

export async function getWithdrawals(creatorId?: string) {
  const rows = await db
    .select()
    .from(withdrawalRequests)
    .where(creatorId ? eq(withdrawalRequests.creatorId, creatorId) : undefined)
    .orderBy(desc(withdrawalRequests.requestedAt));
  return rows.map((w) => ({ ...w, currency: w.currency as Currency, requestedAt: w.requestedAt.toISOString() }));
}

export async function getPayoutAccount(creatorId: string) {
  return db.query.payoutAccounts.findFirst({ where: eq(schema.payoutAccounts.creatorId, creatorId) });
}

/** Latest view report per manual-platform submission, for the creator's videos table. */
export async function getLatestViewReports(creatorId: string) {
  const rows = await db
    .select({
      id: schema.viewReports.id,
      submissionId: schema.viewReports.submissionId,
      views: schema.viewReports.views,
      status: schema.viewReports.status,
      reason: schema.viewReports.reason,
      submittedAt: schema.viewReports.submittedAt,
    })
    .from(schema.viewReports)
    .innerJoin(videoSubmissions, eq(videoSubmissions.id, schema.viewReports.submissionId))
    .where(eq(videoSubmissions.creatorId, creatorId))
    .orderBy(desc(schema.viewReports.submittedAt));
  const latest = new Map<string, (typeof rows)[number]>();
  for (const r of rows) if (!latest.has(r.submissionId)) latest.set(r.submissionId, r);
  return latest;
}

/** Reports waiting for an admin, with what's needed to judge them. Never loads the screenshot bytes. */
export async function getPendingViewReports() {
  const rows = await db
    .select({
      id: schema.viewReports.id,
      views: schema.viewReports.views,
      submittedAt: schema.viewReports.submittedAt,
      submissionId: videoSubmissions.id,
      platform: videoSubmissions.platform,
      url: videoSubmissions.url,
      videoSubmittedAt: videoSubmissions.submittedAt,
      campaign: campaigns.title,
      creator: user.name,
    })
    .from(schema.viewReports)
    .innerJoin(videoSubmissions, eq(videoSubmissions.id, schema.viewReports.submissionId))
    .innerJoin(campaigns, eq(campaigns.id, videoSubmissions.campaignId))
    .innerJoin(user, eq(user.id, videoSubmissions.creatorId))
    .where(eq(schema.viewReports.status, "Pending"))
    .orderBy(schema.viewReports.submittedAt);
  const ids = [...new Set(rows.map((r) => r.submissionId))];
  const snaps = ids.length
    ? await db
        .select()
        .from(videoMetricSnapshots)
        .where(inArray(videoMetricSnapshots.submissionId, ids))
        .orderBy(desc(videoMetricSnapshots.at))
    : [];
  return rows.map((r) => {
    const mine = snaps.filter((s) => s.submissionId === r.submissionId);
    return {
      ...r,
      submittedAt: r.submittedAt.toISOString(),
      videoSubmittedAt: r.videoSubmittedAt.toISOString(),
      isBaseline: mine.length === 0,
      lastVerified: mine[0] ? { views: mine[0].views, at: mine[0].at.toISOString() } : null,
    };
  });
}

export type Wallet = {
  currency: Currency;
  estimated: number;
  pending: number;
  approved: number;
  available: number;
  withdrawn: number;
  inFlight: number;
};

/** Per-currency balances. Only approved earnings minus withdrawals (paid or in progress) are available. */
export async function getWallets(creatorId: string): Promise<Wallet[]> {
  const [subs, ws] = await Promise.all([getCreatorSubmissions(creatorId), getWithdrawals(creatorId)]);
  const currencies = [...new Set([...subs.map((s) => s.currency), ...ws.map((w) => w.currency)])];
  return currencies.map((currency) => {
    const mine = subs.filter((s) => s.currency === currency);
    const total = (status: EarningStatus) =>
      mine.filter((s) => s.earningStatus === status).reduce((t, s) => t + s.earningMinor, 0);
    const live = ws.filter((w) => w.currency === currency && w.status !== "Rejected");
    const withdrawn = live.filter((w) => w.status === "Paid").reduce((t, w) => t + w.amountMinor, 0);
    const inFlight = live.filter((w) => w.status !== "Paid").reduce((t, w) => t + w.amountMinor, 0);
    const approved = total("Approved") + total("Adjusted");
    return {
      currency,
      estimated: total("Estimated"),
      pending: total("Pending"),
      approved,
      withdrawn,
      inFlight,
      available: Math.max(0, approved - withdrawn - inFlight),
    };
  });
}

// ---------- Brand ----------

export async function getBrandCampaigns(brandId: string) {
  const rows = await db.select().from(campaigns).where(eq(campaigns.brandId, brandId)).orderBy(desc(campaigns.createdAt));
  return hydrate(rows);
}

// ---------- Admin ----------

export async function getAdminOverview() {
  const [all, [{ creators }], brandRows, subs, pendingWithdrawals] = await Promise.all([
    db.select().from(campaigns).then(hydrate),
    db.select({ creators: count() }).from(user).where(eq(user.role, "creator")),
    db.select({ verification: brandProfiles.verification }).from(brandProfiles),
    db.select().from(videoSubmissions),
    db
      .select()
      .from(withdrawalRequests)
      .where(or(eq(withdrawalRequests.status, "Pending"), eq(withdrawalRequests.status, "Processing"))),
  ]);
  const allSubs = all.flatMap((c) => c.submissions);
  return {
    creators,
    brands: brandRows.length,
    unverifiedBrands: brandRows.filter((b) => b.verification !== "Verified").length,
    activeCampaigns: all.filter((c) => c.status === "Active").length,
    pendingApprovals: all.filter((c) => c.status === "Pending approval"),
    submissions: subs.length,
    underReview: subs.filter((s) => s.status === "Under review").length,
    syncErrors: allSubs.filter((s) => !s.sync.ok),
    pendingWithdrawals,
    campaigns: all,
  };
}

/** Earnings waiting for review: Pending submissions in ended campaigns, with their open view reports. */
export async function getEarningsQueue() {
  const ended = await db.select().from(campaigns).where(sql`${campaigns.endsAt} <= now()`).then(hydrate);
  const pending = ended.flatMap((c) => c.submissions.filter((s) => s.earningStatus === "Pending" && s.status !== "Rejected"));
  const ids = pending.map((s) => s.id);
  const open = ids.length
    ? await db
        .select({ id: schema.viewReports.submissionId, n: count() })
        .from(schema.viewReports)
        .where(and(inArray(schema.viewReports.submissionId, ids), eq(schema.viewReports.status, "Pending")))
        .groupBy(schema.viewReports.submissionId)
    : [];
  const openBy = new Map(open.map((r) => [r.id, r.n]));
  const byCampaign = new Map(ended.map((c) => [c.id, c]));
  return pending.map((s) => {
    const c = byCampaign.get(s.campaignId)!;
    return { ...s, pendingReports: openBy.get(s.id) ?? 0, budgetLeft: c.budgetMinor - c.approvedSpend };
  });
}

/** Every brand and creator for the admin Users page, newest first. */
export async function getAdminUsers() {
  const [brands, creators, campaignCounts, videoCounts] = await Promise.all([
    db
      .select({ b: brandProfiles, email: user.email, emailVerified: user.emailVerified })
      .from(brandProfiles)
      .innerJoin(user, eq(user.id, brandProfiles.ownerId))
      .orderBy(desc(brandProfiles.createdAt)),
    db
      .select({ id: user.id, name: user.name, email: user.email, emailVerified: user.emailVerified, createdAt: user.createdAt, p: schema.creatorProfiles })
      .from(user)
      .leftJoin(schema.creatorProfiles, eq(schema.creatorProfiles.userId, user.id))
      .where(eq(user.role, "creator"))
      .orderBy(desc(user.createdAt)),
    db.select({ id: campaigns.brandId, n: count() }).from(campaigns).groupBy(campaigns.brandId),
    db.select({ id: videoSubmissions.creatorId, n: count() }).from(videoSubmissions).groupBy(videoSubmissions.creatorId),
  ]);
  const campaignsBy = new Map(campaignCounts.map((r) => [r.id, r.n]));
  const videosBy = new Map(videoCounts.map((r) => [r.id, r.n]));
  return {
    brands: brands.map(({ b, email, emailVerified }) => ({ ...b, email, emailVerified, campaigns: campaignsBy.get(b.id) ?? 0 })),
    creators: creators.map((c) => ({ ...c, createdAt: c.createdAt.toISOString(), videos: videosBy.get(c.id) ?? 0 })),
  };
}

export async function getAllWithdrawals() {
  const rows = await db
    .select({ w: withdrawalRequests, creatorName: user.name })
    .from(withdrawalRequests)
    .innerJoin(user, eq(user.id, withdrawalRequests.creatorId))
    .orderBy(desc(withdrawalRequests.requestedAt));
  return rows.map(({ w, creatorName }) => ({
    ...w,
    currency: w.currency as Currency,
    requestedAt: w.requestedAt.toISOString(),
    creator: { name: creatorName },
  }));
}

// ---------- Settings ----------

export async function getCreatorSettings(userId: string) {
  const [row] = await db
    .select({ u: user, p: schema.creatorProfiles })
    .from(user)
    .innerJoin(schema.creatorProfiles, eq(schema.creatorProfiles.userId, user.id))
    .where(eq(user.id, userId));
  return row;
}

export async function getBrandSettings(brandId: string, ownerId: string) {
  const [row] = await db
    .select({ u: user, b: brandProfiles })
    .from(brandProfiles)
    .innerJoin(user, eq(user.id, brandProfiles.ownerId))
    .where(and(eq(brandProfiles.id, brandId), eq(brandProfiles.ownerId, ownerId)));
  return row;
}
