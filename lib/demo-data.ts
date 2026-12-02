// DEMO DATASET. Every brand, creator, video and amount here is fictional and is
// shown with a "Demo" label in the app. Replace lib/data.ts reads with API calls
// once api.nocturnemedia.net exists; nothing else should import this file.

import type { Snapshot } from "./earnings";
import type { Currency } from "./format";

export type Platform = "YouTube";
export type CampaignStatus =
  | "Draft"
  | "Pending approval"
  | "Scheduled"
  | "Active"
  | "Paused"
  | "Expired"
  | "Completed"
  | "Rejected";
export type EarningStatus = "Estimated" | "Pending" | "Approved" | "Adjusted" | "Rejected";
export type SubmissionStatus = "Tracking" | "Under review" | "Final" | "Rejected";
export type WithdrawalStatus = "Pending" | "Approved" | "Processing" | "Paid" | "Rejected";

export type Brand = { id: string; name: string; initials: string; verified: boolean };
export type Creator = { id: string; name: string; channel: string; country: string; joinedAt: string };

export type Campaign = {
  id: string;
  brandId: string;
  title: string;
  summary: string;
  platforms: Platform[];
  currency: Currency;
  rateMinor: number; // per 1,000 eligible views
  budgetMinor: number;
  capViewsPerVideo: number;
  startsAt: string;
  endsAt: string;
  status: CampaignStatus;
  eligibility: string[];
  guidelines: string[];
  submittedForApprovalAt?: string;
};

export type Submission = {
  id: string;
  campaignId: string;
  creatorId: string;
  title: string;
  platform: Platform;
  videoId: string;
  submittedAt: string;
  status: SubmissionStatus;
  earningStatus: EarningStatus;
  rejectionReason?: string;
  sync: { ok: boolean; lastSuccessAt: string; error?: string };
  snapshots: Snapshot[]; // first snapshot is the baseline taken at submission
};

export type Withdrawal = {
  id: string;
  creatorId: string;
  amountMinor: number;
  currency: Currency;
  method: string;
  status: WithdrawalStatus;
  requestedAt: string;
  reference: string;
};

export const MIN_WITHDRAWAL_MINOR: Record<Currency, number> = { USD: 1000, PKR: 200000 };

export const brands: Brand[] = [
  { id: "b1", name: "Halden Coffee", initials: "HC", verified: true },
  { id: "b2", name: "Volt Mobile", initials: "VM", verified: true },
  { id: "b3", name: "Kora Skincare", initials: "KS", verified: true },
  { id: "b4", name: "Pixel Ferry Games", initials: "PF", verified: true },
  { id: "b5", name: "Lumen Audio", initials: "LA", verified: true },
  { id: "b6", name: "Tandoor & Co.", initials: "TC", verified: false },
];

export const creators: Creator[] = [
  { id: "cr1", name: "Sana Malik", channel: "Sana Brews", country: "Pakistan", joinedAt: "2026-10-04T09:00:00Z" },
  { id: "cr2", name: "Hamza Qureshi", channel: "Hamza Tech Desk", country: "Pakistan", joinedAt: "2026-10-12T09:00:00Z" },
  { id: "cr3", name: "Ayesha Raza", channel: "Ayesha Everyday", country: "Pakistan", joinedAt: "2026-11-02T09:00:00Z" },
];

/** The creator the demo creator workspace is "logged in" as. */
export const DEMO_CREATOR_ID = "cr1";
/** The brand the demo brand workspace is "logged in" as. */
export const DEMO_BRAND_ID = "b1";

const yt = ["YouTube"] as Platform[];

export const campaigns: Campaign[] = [
  {
    id: "c1",
    brandId: "b1",
    title: "Halden Morning Blend launch",
    summary: "Show how Halden Morning Blend fits into your morning. Any format, at least 45 seconds of product on screen.",
    platforms: yt,
    currency: "USD",
    rateMinor: 200,
    budgetMinor: 150000,
    capViewsPerVideo: 50000,
    startsAt: "2026-11-29T19:00:00Z",
    endsAt: "2026-12-05T18:59:00Z",
    status: "Active",
    eligibility: ["YouTube channel with at least 1,000 subscribers", "Audience mainly in Pakistan", "Only views after you submit the video count"],
    guidelines: ["Say “Halden Morning Blend” within the first 30 seconds", "Link halden.example in the description", "No comparisons with other coffee brands"],
  },
  {
    id: "c2",
    brandId: "b2",
    title: "Volt X2 unboxing week",
    summary: "Unbox the Volt X2 and share your honest first impressions, including battery and camera.",
    platforms: yt,
    currency: "PKR",
    rateMinor: 40000,
    budgetMinor: 30000000,
    capViewsPerVideo: 100000,
    startsAt: "2026-11-30T19:00:00Z",
    endsAt: "2026-12-04T18:59:00Z",
    status: "Active",
    eligibility: ["Tech or lifestyle channel", "Only views after you submit the video count"],
    guidelines: ["Show the phone out of the box on camera", "Mention the PKR price", "Add #VoltX2 to the title"],
  },
  {
    id: "c3",
    brandId: "b3",
    title: "Kora winter skin routine",
    summary: "Film your evening routine with the Kora Winter Set and explain why each step matters.",
    platforms: yt,
    currency: "USD",
    rateMinor: 300,
    budgetMinor: 200000,
    capViewsPerVideo: 40000,
    startsAt: "2026-12-04T19:00:00Z",
    endsAt: "2026-12-08T18:59:00Z",
    status: "Scheduled",
    eligibility: ["Beauty or lifestyle channel", "Creators aged 18 or over", "Only views after you submit the video count"],
    guidelines: ["Use all three products on camera", "No medical claims", "Disclose the partnership in the first 10 seconds"],
  },
  {
    id: "c4",
    brandId: "b4",
    title: "Harbor Run gameplay sprint",
    summary: "Play the first two levels of Harbor Run and react honestly. Shorts and long-form both accepted.",
    platforms: yt,
    currency: "USD",
    rateMinor: 180,
    budgetMinor: 80000,
    capViewsPerVideo: 60000,
    startsAt: "2026-11-28T19:00:00Z",
    endsAt: "2026-12-03T18:59:00Z",
    status: "Active",
    eligibility: ["Gaming channel", "Only views after you submit the video count"],
    guidelines: ["Show the store page link on screen", "No paid view promotion"],
  },
  {
    id: "c5",
    brandId: "b5",
    title: "Lumen Studio One review",
    summary: "A long-form review of the Lumen Studio One headphones after a week of daily use.",
    platforms: yt,
    currency: "USD",
    rateMinor: 150,
    budgetMinor: 120000,
    capViewsPerVideo: 80000,
    startsAt: "2026-11-10T19:00:00Z",
    endsAt: "2026-11-17T18:59:00Z",
    status: "Completed",
    eligibility: ["Tech or music channel", "Only views after you submit the video count"],
    guidelines: ["Minimum 6 minutes", "Include a sound test segment"],
  },
  {
    id: "c6",
    brandId: "b6",
    title: "Tandoor & Co. family dinner",
    summary: "Cook a family dinner with Tandoor & Co. spice kits and share the recipe.",
    platforms: yt,
    currency: "PKR",
    rateMinor: 35000,
    budgetMinor: 15000000,
    capViewsPerVideo: 50000,
    startsAt: "2026-12-06T19:00:00Z",
    endsAt: "2026-12-10T18:59:00Z",
    status: "Pending approval",
    submittedForApprovalAt: "2026-12-01T11:20:00Z",
    eligibility: ["Food channel", "Only views after you submit the video count"],
    guidelines: ["Show the spice kit packaging", "Recipe in the description"],
  },
  {
    id: "c7",
    brandId: "b1",
    title: "Halden Cold Brew summer teaser",
    summary: "Draft brief for the cold brew range.",
    platforms: yt,
    currency: "USD",
    rateMinor: 250,
    budgetMinor: 100000,
    capViewsPerVideo: 40000,
    startsAt: "2027-03-01T19:00:00Z",
    endsAt: "2027-03-05T18:59:00Z",
    status: "Draft",
    eligibility: [],
    guidelines: [],
  },
  {
    id: "c8",
    brandId: "b1",
    title: "Halden Winter Blend",
    summary: "Winter Blend tasting videos.",
    platforms: yt,
    currency: "USD",
    rateMinor: 200,
    budgetMinor: 60000,
    capViewsPerVideo: 30000,
    startsAt: "2026-12-08T19:00:00Z",
    endsAt: "2026-12-11T18:59:00Z",
    status: "Pending approval",
    submittedForApprovalAt: "2026-12-02T06:45:00Z",
    eligibility: ["Food or lifestyle channel"],
    guidelines: ["Show the Winter Blend bag on camera"],
  },
];

const s = (at: string, views: number) => ({ at, views });

export const submissions: Submission[] = [
  {
    id: "v1", campaignId: "c1", creatorId: "cr1", title: "Morning routine with Halden", platform: "YouTube",
    videoId: "hD7k2LmQx0a", submittedAt: "2026-11-30T05:00:00Z", status: "Tracking", earningStatus: "Estimated",
    sync: { ok: true, lastSuccessAt: "2026-12-02T08:30:00Z" },
    snapshots: [s("2026-11-30T05:00:00Z", 3100), s("2026-11-30T11:00:00Z", 6400), s("2026-12-01T05:00:00Z", 11800), s("2026-12-02T08:30:00Z", 15100)],
  },
  {
    id: "v2", campaignId: "c1", creatorId: "cr1", title: "Three brews, one grinder", platform: "YouTube",
    videoId: "Qa91mZr44Te", submittedAt: "2026-12-01T04:00:00Z", status: "Tracking", earningStatus: "Estimated",
    sync: { ok: true, lastSuccessAt: "2026-12-02T08:30:00Z" },
    snapshots: [s("2026-12-01T04:00:00Z", 200), s("2026-12-01T16:00:00Z", 4300), s("2026-12-02T08:30:00Z", 9400)],
  },
  {
    id: "v3", campaignId: "c2", creatorId: "cr1", title: "Volt X2 unboxing: a coffee person's phone?", platform: "YouTube",
    videoId: "Vx2unbx01Pk", submittedAt: "2026-12-01T07:00:00Z", status: "Tracking", earningStatus: "Estimated",
    sync: { ok: false, lastSuccessAt: "2026-12-02T05:00:00Z", error: "YouTube API quota reached. Next attempt at 15:00 PKT." },
    snapshots: [s("2026-12-01T07:00:00Z", 1000), s("2026-12-01T19:00:00Z", 4900), s("2026-12-02T05:00:00Z", 8250)],
  },
  {
    id: "v4", campaignId: "c5", creatorId: "cr1", title: "Lumen Studio One: a week later", platform: "YouTube",
    videoId: "Lm5tud10nE1", submittedAt: "2026-11-11T06:00:00Z", status: "Final", earningStatus: "Approved",
    sync: { ok: true, lastSuccessAt: "2026-11-17T18:00:00Z" },
    snapshots: [s("2026-11-11T06:00:00Z", 0), s("2026-11-14T06:00:00Z", 22000), s("2026-11-17T18:00:00Z", 40000), s("2026-11-20T06:00:00Z", 46000)],
  },
  {
    id: "v5", campaignId: "c5", creatorId: "cr1", title: "Mixing a podcast on Studio One", platform: "YouTube",
    videoId: "Mx1ngP0dc4s", submittedAt: "2026-11-12T06:00:00Z", status: "Final", earningStatus: "Approved",
    sync: { ok: true, lastSuccessAt: "2026-11-17T18:00:00Z" },
    snapshots: [s("2026-11-12T06:00:00Z", 600), s("2026-11-15T06:00:00Z", 15000), s("2026-11-17T18:00:00Z", 28000)],
  },
  {
    id: "v6", campaignId: "c1", creatorId: "cr1", title: "Halden latte art attempt", platform: "YouTube",
    videoId: "LtArt0Hd9xQ", submittedAt: "2026-12-01T10:00:00Z", status: "Rejected", earningStatus: "Rejected",
    rejectionReason: "The required wording “Halden Morning Blend” does not appear in the first 30 seconds.",
    sync: { ok: true, lastSuccessAt: "2026-12-01T10:05:00Z" },
    snapshots: [s("2026-12-01T10:00:00Z", 1200)],
  },
  {
    id: "v7", campaignId: "c1", creatorId: "cr2", title: "Coffee that powers my desk setup", platform: "YouTube",
    videoId: "Hm2dskCf3eX", submittedAt: "2026-11-30T09:00:00Z", status: "Tracking", earningStatus: "Estimated",
    sync: { ok: true, lastSuccessAt: "2026-12-02T08:30:00Z" },
    snapshots: [s("2026-11-30T09:00:00Z", 800), s("2026-12-01T09:00:00Z", 21000), s("2026-12-02T08:30:00Z", 38500)],
  },
  {
    id: "v8", campaignId: "c1", creatorId: "cr3", title: "My slow Sunday morning", platform: "YouTube",
    videoId: "Ay3slwSnd4y", submittedAt: "2026-12-01T06:00:00Z", status: "Under review", earningStatus: "Pending",
    sync: { ok: true, lastSuccessAt: "2026-12-02T08:30:00Z" },
    snapshots: [s("2026-12-01T06:00:00Z", 50), s("2026-12-02T08:30:00Z", 61000)],
  },
  {
    id: "v9", campaignId: "c4", creatorId: "cr2", title: "Harbor Run first impressions", platform: "YouTube",
    videoId: "HrbRn1st1mp", submittedAt: "2026-11-29T12:00:00Z", status: "Tracking", earningStatus: "Estimated",
    sync: { ok: true, lastSuccessAt: "2026-12-02T08:30:00Z" },
    snapshots: [s("2026-11-29T12:00:00Z", 400), s("2026-12-02T08:30:00Z", 52400)],
  },
];

export const withdrawals: Withdrawal[] = [
  { id: "w1", creatorId: "cr1", amountMinor: 6000, currency: "USD", method: "Bank transfer · •••• 4821", status: "Paid", requestedAt: "2026-11-21T07:00:00Z", reference: "WD-DEMO-0013" },
  { id: "w2", creatorId: "cr1", amountMinor: 2000, currency: "USD", method: "Bank transfer · •••• 4821", status: "Pending", requestedAt: "2026-12-01T13:00:00Z", reference: "WD-DEMO-0021" },
  { id: "w3", creatorId: "cr2", amountMinor: 4500, currency: "USD", method: "Bank transfer · •••• 1170", status: "Processing", requestedAt: "2026-11-30T10:00:00Z", reference: "WD-DEMO-0019" },
];

/** Fraud review queue (admin). */
export const fraudFlags = [
  { id: "f1", submissionId: "v8", reason: "61,000 views in 26 hours on a channel that averages 2,000 per video.", raisedAt: "2026-12-02T08:35:00Z", status: "Open" as const },
];

/** Account details shown on the settings pages. Fictional; emails use the reserved example.com domain. */
export const profiles = {
  creator: {
    cr1: {
      fullName: "Sana Malik",
      displayName: "Sana Brews",
      email: "sana@example.com",
      emailVerified: true,
      phone: "+92 300 0000001",
      country: "Pakistan",
      currency: "PKR" as Currency,
      bio: "Slow mornings, good coffee and honest reviews.",
    },
  },
  brand: {
    b1: {
      legalName: "Halden Coffee (Private) Limited",
      brandName: "Halden Coffee",
      website: "https://halden.example",
      contactName: "Omar Siddiqui",
      email: "partners@halden.example",
      emailVerified: true,
      phone: "+92 21 0000 0002",
      country: "Pakistan",
      description: "Small-batch coffee roasted in Karachi.",
      verification: "Verified" as const,
    },
  },
  admin: { fullName: "Platform Admin", email: "admin@example.com", emailVerified: true },
};
