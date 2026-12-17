// Database schema. Column names are snake_case in Postgres (see `casing` in lib/db/index.ts
// and drizzle.config.ts); JS keys are camelCase. Money is always integer minor units.

import { sql } from "drizzle-orm";
import {
  bigint,
  customType,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------- Auth (shape required by Better Auth) ----------

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  role: text({ enum: ["creator", "brand", "admin"] }).notNull().default("creator"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.identifier)],
);

// ---------- Profiles ----------

export const creatorProfiles = pgTable("creator_profiles", {
  userId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  displayName: text().notNull(),
  phone: text(),
  country: text(),
  currency: text({ enum: ["USD", "PKR"] }).notNull().default("PKR"),
  bio: text(),
  updatedAt: updatedAt(),
});

export const brandProfiles = pgTable("brand_profiles", {
  id: uuid().primaryKey().defaultRandom(),
  ownerId: text()
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  brandName: text().notNull(),
  legalName: text(),
  website: text(),
  description: text(),
  contactName: text(),
  phone: text(),
  country: text(),
  verification: text({ enum: ["Pending", "Verified", "Rejected"] }).notNull().default("Pending"),
  // Set when a logo is uploaded; versions the public logo URL. Null means no logo.
  logoUpdatedAt: timestamp({ withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// Logo bytes live apart from brand_profiles so campaign lists don't load images.
export const brandLogos = pgTable("brand_logos", {
  brandId: uuid()
    .primaryKey()
    .references(() => brandProfiles.id, { onDelete: "cascade" }),
  image: bytea().notNull(),
  imageType: text().notNull(), // sniffed from the bytes: image/png, image/jpeg or image/webp
  updatedAt: updatedAt(),
});

// ---------- Campaigns ----------

export const campaignStatuses = [
  "Draft",
  "Pending approval",
  "Scheduled",
  "Active",
  "Paused",
  "Expired",
  "Completed",
  "Rejected",
] as const;

export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid().primaryKey().defaultRandom(),
    brandId: uuid()
      .notNull()
      .references(() => brandProfiles.id, { onDelete: "restrict" }),
    title: text().notNull(),
    summary: text().notNull(),
    platforms: text().array().notNull().default(sql`'{YouTube}'`),
    currency: text({ enum: ["USD", "PKR"] }).notNull(),
    rateMinor: integer().notNull(), // per 1,000 eligible views
    // Overrides rateMinor for creators from these countries: { "United States": 500 }.
    countryRates: jsonb().$type<Record<string, number>>().notNull().default({}),
    budgetMinor: bigint({ mode: "number" }).notNull(),
    // Budget already used before or outside this platform; set by an admin, counted as approved spend.
    spentOffsetMinor: bigint({ mode: "number" }).notNull().default(0),
    // Creators who took part before or outside this platform; set by an admin with spentOffsetMinor.
    participantsOffset: integer().notNull().default(0),
    // Reported views, eligible views and videos from before or outside this platform; set by an admin.
    viewsOffset: bigint({ mode: "number" }).notNull().default(0),
    eligibleOffset: bigint({ mode: "number" }).notNull().default(0),
    videosOffset: integer().notNull().default(0),
    capViewsPerVideo: integer(),
    startsAt: timestamp({ withTimezone: true }).notNull(),
    endsAt: timestamp({ withTimezone: true }).notNull(),
    status: text({ enum: campaignStatuses }).notNull().default("Draft"),
    eligibility: text().array().notNull().default(sql`'{}'`),
    guidelines: text().array().notNull().default(sql`'{}'`),
    prohibited: text().array().notNull().default(sql`'{}'`),
    // Content creators may use (logo packs, Drive folders): one "Label - link" per entry. Shown to approved creators only.
    assets: text().array().notNull().default(sql`'{}'`),
    submittedForApprovalAt: timestamp({ withTimezone: true }),
    reviewedAt: timestamp({ withTimezone: true }),
    reviewedBy: text().references(() => user.id),
    rejectionReason: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index().on(t.brandId),
    index().on(t.status),
    check("campaigns_rate_positive", sql`${t.rateMinor} > 0`),
    check("campaigns_budget_positive", sql`${t.budgetMinor} > 0`),
    check("campaigns_participants_offset_nonneg", sql`${t.participantsOffset} >= 0`),
    check("campaigns_views_offset_nonneg", sql`${t.viewsOffset} >= 0`),
    check("campaigns_eligible_offset_nonneg", sql`${t.eligibleOffset} >= 0`),
    check("campaigns_videos_offset_nonneg", sql`${t.videosOffset} >= 0`),
    check("campaigns_spent_offset_range", sql`${t.spentOffsetMinor} >= 0 and ${t.spentOffsetMinor} <= ${t.budgetMinor}`),
    check("campaigns_dates", sql`${t.endsAt} > ${t.startsAt}`),
  ],
);

export const joinStatuses = ["Pending", "Approved", "Rejected"] as const;

// A creator asks to join; the campaign's brand approves before videos can be submitted.
export const campaignJoins = pgTable(
  "campaign_joins",
  {
    campaignId: uuid()
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    creatorId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinedAt: createdAt(),
    status: text({ enum: joinStatuses }).notNull().default("Pending"),
    decidedAt: timestamp({ withTimezone: true }),
    // The creator's country when they joined; fixes their rate so changing country later can't change it.
    country: text(),
  },
  (t) => [primaryKey({ columns: [t.campaignId, t.creatorId] })],
);

// ---------- Videos and metrics ----------

export const videoSubmissions = pgTable(
  "video_submissions",
  {
    id: uuid().primaryKey().defaultRandom(),
    campaignId: uuid()
      .notNull()
      .references(() => campaigns.id, { onDelete: "restrict" }),
    creatorId: text()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    platform: text({ enum: ["YouTube", "TikTok", "Instagram", "Facebook"] }).notNull(),
    videoId: text().notNull(),
    url: text().notNull(),
    title: text(),
    status: text({ enum: ["Tracking", "Under review", "Final", "Rejected"] }).notNull().default("Under review"),
    earningStatus: text({ enum: ["Estimated", "Pending", "Approved", "Adjusted", "Rejected"] })
      .notNull()
      .default("Estimated"),
    // Frozen when an admin approves or adjusts the earning, so later readings can't change a paid balance.
    approvedMinor: bigint({ mode: "number" }),
    rejectionReason: text(),
    syncOk: boolean().notNull().default(true),
    syncError: text(),
    lastSyncAt: timestamp({ withTimezone: true }),
    submittedAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    // A video can earn from one campaign only, ever.
    uniqueIndex("video_submissions_platform_video").on(t.platform, t.videoId),
    index().on(t.campaignId),
    index().on(t.creatorId),
  ],
);

export const videoMetricSnapshots = pgTable(
  "video_metric_snapshots",
  {
    id: uuid().primaryKey().defaultRandom(),
    submissionId: uuid()
      .notNull()
      .references(() => videoSubmissions.id, { onDelete: "cascade" }),
    at: timestamp({ withTimezone: true }).notNull(),
    views: bigint({ mode: "number" }).notNull(),
  },
  (t) => [index().on(t.submissionId, t.at)],
);

/**
 * Creator-reported views for platforms without a public API (see lib/platforms.ts).
 * An approved report becomes a metric snapshot dated when it was submitted.
 */
export const viewReports = pgTable(
  "view_reports",
  {
    id: uuid().primaryKey().defaultRandom(),
    submissionId: uuid()
      .notNull()
      .references(() => videoSubmissions.id, { onDelete: "cascade" }),
    views: bigint({ mode: "number" }).notNull(),
    // shortcut: screenshots live in Postgres (3 MB cap); move to object storage when volume grows.
    proof: bytea().notNull(),
    proofType: text().notNull(),
    status: text({ enum: ["Pending", "Approved", "Rejected"] }).notNull().default("Pending"),
    reason: text(),
    reviewedBy: text().references(() => user.id),
    reviewedAt: timestamp({ withTimezone: true }),
    submittedAt: createdAt(),
  },
  (t) => [index().on(t.submissionId), index().on(t.status), check("view_reports_views_nonneg", sql`${t.views} >= 0`)],
);

// ---------- Money ----------

/** One payout account per creator. Admins send money to it by hand (see lib/payout.ts). */
export const payoutAccounts = pgTable("payout_accounts", {
  creatorId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  method: text({ enum: ["Bank transfer", "JazzCash", "Easypaisa"] }).notNull(),
  accountTitle: text().notNull(),
  accountNumber: text().notNull(),
  bankName: text(),
  updatedAt: updatedAt(),
});

export const withdrawalRequests = pgTable(
  "withdrawal_requests",
  {
    id: uuid().primaryKey().defaultRandom(),
    creatorId: text()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    amountMinor: bigint({ mode: "number" }).notNull(),
    currency: text({ enum: ["USD", "PKR"] }).notNull(),
    method: text().notNull(),
    status: text({ enum: ["Pending", "Approved", "Processing", "Paid", "Rejected"] }).notNull().default("Pending"),
    reference: text().notNull().unique(),
    // Copy of the payout account at request time, so a later edit can't redirect this payment.
    payout: jsonb().$type<{ method: string; accountTitle: string; accountNumber: string; bankName: string | null }>(),
    adminNote: text(), // transfer ID when Paid, reason when Rejected
    processedBy: text().references(() => user.id),
    processedAt: timestamp({ withTimezone: true }),
    requestedAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index().on(t.creatorId), check("withdrawal_amount_positive", sql`${t.amountMinor} > 0`)],
);

// ---------- Settings ----------

/** Single row (id = 1) of admin-editable platform rules. Missing row means the defaults in lib/data.ts. */
export const platformSettings = pgTable(
  "platform_settings",
  {
    id: integer().primaryKey().default(1),
    minWithdrawalUsdMinor: integer().notNull(),
    minWithdrawalPkrMinor: integer().notNull(),
    minCampaignDays: integer().notNull(),
    maxCampaignDays: integer().notNull(),
    updatedBy: text().references(() => user.id),
    updatedAt: updatedAt(),
  },
  (t) => [check("platform_settings_single_row", sql`${t.id} = 1`)],
);

// ---------- Audit ----------

/** Every admin action touching money, campaign rules or account status lands here. */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid().primaryKey().defaultRandom(),
    actorId: text().references(() => user.id, { onDelete: "set null" }),
    action: text().notNull(),
    entityType: text().notNull(),
    entityId: text().notNull(),
    reason: text(),
    before: jsonb(),
    after: jsonb(),
    at: createdAt(),
  },
  (t) => [index().on(t.entityType, t.entityId), index().on(t.at)],
);
